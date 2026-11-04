import { spawn, spawnSync } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appUrl = "http://127.0.0.1:3000/";
const chromeDebugUrl = "http://127.0.0.1:9224";
const chromeCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
];

function startProcess(command, args) {
  return spawn(command, args, {
    cwd: workspaceRoot,
    stdio: "ignore",
    windowsHide: true
  });
}

function killTree(childProcess) {
  if (!childProcess || childProcess.exitCode !== null) {
    return;
  }

  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(childProcess.pid), "/T", "/F"], {
      stdio: "ignore"
    });
    return;
  }

  childProcess.kill("SIGTERM");
}

async function waitForHttp(url, attempts = 60) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return response;
      }
    } catch {
      // The local service is still starting.
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Timed out waiting for ${url}`);
}

async function requestChromeJson(pathname, method = "GET") {
  const response = await fetch(`${chromeDebugUrl}${pathname}`, { method });

  if (!response.ok) {
    throw new Error(`Chrome request failed: ${method} ${pathname}`);
  }

  return response.json();
}

function connectToTarget(webSocketDebuggerUrl) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(webSocketDebuggerUrl);
    const pending = new Map();
    let nextId = 1;

    socket.addEventListener("open", () => {
      resolve({
        close() {
          socket.close();
        },
        send(method, params = {}) {
          const id = nextId;
          nextId += 1;
          socket.send(JSON.stringify({ id, method, params }));

          return new Promise((innerResolve, innerReject) => {
            pending.set(id, { resolve: innerResolve, reject: innerReject });
          });
        }
      });
    });

    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);

      if (!message.id || !pending.has(message.id)) {
        return;
      }

      const callbacks = pending.get(message.id);
      pending.delete(message.id);

      if (message.error) {
        callbacks.reject(new Error(message.error.message));
        return;
      }

      callbacks.resolve(message.result);
    });

    socket.addEventListener("error", reject);
  });
}

async function waitForDocumentComplete(client) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const result = await client.send("Runtime.evaluate", {
      expression: "document.readyState",
      returnByValue: true
    });

    if (result.result.value === "complete") {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  throw new Error("Timed out waiting for document completion.");
}

async function createClient(width, height, mobile) {
  const target = await requestChromeJson(
    `/json/new?${encodeURIComponent(appUrl)}`,
    "PUT"
  );
  const client = await connectToTarget(target.webSocketDebuggerUrl);
  await client.send("Page.enable");
  await client.send("Runtime.enable");
  await client.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile
  });
  await client.send("Page.navigate", { url: appUrl });
  await waitForDocumentComplete(client);
  await new Promise((resolve) => setTimeout(resolve, 1200));

  return client;
}

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true
  });

  return result.result.value;
}

async function findChromeExecutable() {
  for (const candidate of chromeCandidates) {
    try {
      await access(candidate);
      return candidate;
    } catch {
      // Try the next known browser location.
    }
  }

  throw new Error("No Chrome or Edge executable was found for shell testing.");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

let devServer = null;
let chrome = null;

try {
  try {
    await waitForHttp(appUrl, 2);
  } catch {
    devServer = startProcess("cmd.exe", [
      "/c",
      "npx.cmd",
      "pnpm@11.13.1",
      "dev",
      "--hostname",
      "127.0.0.1",
      "--port",
      "3000"
    ]);
    await waitForHttp(appUrl);
  }

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase7-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9224",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const desktopClient = await createClient(1440, 900, false);
  const desktop = await evaluate(
    desktopClient,
    `(() => {
      const navLinks = getComputedStyle(document.querySelector(".public-nav__links"));
      window.scrollTo(0, 1200);
      return {
        url: location.pathname,
        navVisible: navLinks.display !== "none",
        logoHref: document.querySelector(".brand-mark")?.getAttribute("href"),
        activeHome: Boolean(document.querySelector('.public-nav__link[href="/"][aria-current="page"]')),
        getInTouch: Boolean(document.querySelector('.public-nav__actions a[href="/get-in-touch"]')),
        servicesDropdown: Boolean(document.querySelector(".public-nav__dropdown summary")),
        serviceLinks: document.querySelectorAll(".public-nav__dropdown-link").length,
        footer: Boolean(document.querySelector(".public-footer")),
        footerContact: document.querySelectorAll(".public-footer__contact span").length,
        footerLegal: document.querySelectorAll(".public-footer__legal a").length,
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        loaderGone: !document.querySelector(".logo-loader"),
        loaderSessionFlag: sessionStorage.getItem("exacta-logo-loader-seen") === "true"
      };
    })()`
  );

  await new Promise((resolve) => setTimeout(resolve, 250));
  desktop.backToTopVisible = await evaluate(
    desktopClient,
    `document.querySelector(".back-to-top")?.classList.contains("is-visible")`
  );
  await desktopClient.send("Page.reload");
  await waitForDocumentComplete(desktopClient);
  await new Promise((resolve) => setTimeout(resolve, 120));
  desktop.loaderDoesNotRepeat = await evaluate(
    desktopClient,
    `!document.querySelector(".logo-loader")`
  );
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  const mobile = await evaluate(
    mobileClient,
    `(async () => {
      const toggle = document.querySelector(".mobile-nav__toggle");
      toggle.click();
      await new Promise((resolve) => setTimeout(resolve, 80));
      const panel = document.querySelector(".mobile-nav__panel");
      const openState = {
        menuToggleVisible: getComputedStyle(document.querySelector(".mobile-nav")).display !== "none",
        expanded: toggle.getAttribute("aria-expanded") === "true",
        panelOpen: panel.classList.contains("is-open"),
        mobileLinks: document.querySelectorAll(".mobile-nav__link").length,
        mobileServices: document.querySelectorAll(".mobile-nav__service").length,
        touchTarget: Math.round(toggle.getBoundingClientRect().height) >= 44,
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth
      };
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      await new Promise((resolve) => setTimeout(resolve, 80));
      return {
        ...openState,
        closedByEscape: toggle.getAttribute("aria-expanded") === "false"
      };
    })()`
  );
  mobileClient.close();

  const assertions = {
    desktopNavigationWorks:
      desktop.navVisible &&
      desktop.activeHome &&
      desktop.getInTouch &&
      desktop.servicesDropdown &&
      desktop.serviceLinks >= 8,
    mobileNavigationWorks:
      mobile.menuToggleVisible &&
      mobile.expanded &&
      mobile.panelOpen &&
      mobile.mobileLinks >= 7 &&
      mobile.mobileServices >= 8 &&
      mobile.closedByEscape,
    logoLinksHome: desktop.logoHref === "/",
    footerComplete:
      desktop.footer && desktop.footerContact >= 4 && desktop.footerLegal >= 2,
    noHorizontalOverflow:
      desktop.noHorizontalOverflow && mobile.noHorizontalOverflow,
    touchTarget: mobile.touchTarget,
    loaderSessionSafe:
      desktop.loaderGone && desktop.loaderSessionFlag && desktop.loaderDoesNotRepeat,
    backToTopAppears: Boolean(desktop.backToTopVisible)
  };

  console.log(JSON.stringify({ desktop, mobile, assertions }, null, 2));

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 7 public shell check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
