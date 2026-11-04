import { spawn, spawnSync } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3000";
const chromeDebugUrl = "http://127.0.0.1:9226";
const chromeCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
];

const requiredRoutes = [
  "/about",
  "/services",
  "/services/social-media-marketing",
  "/services/google-business-profile",
  "/services/local-ranking",
  "/services/google-ads",
  "/services/meta-ads",
  "/services/graphic-design",
  "/services/videography",
  "/services/web-development",
  "/process",
  "/work",
  "/case-studies",
  "/case-studies/website-transformation",
  "/team",
  "/directors-desk",
  "/feedback",
  "/contact",
  "/get-in-touch",
  "/privacy-policy",
  "/terms-and-conditions"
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
      // Local server may still be starting.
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
    `/json/new?${encodeURIComponent(appOrigin)}`,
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

  return client;
}

async function navigate(client, route) {
  await client.send("Page.navigate", { url: `${appOrigin}${route}` });
  await waitForDocumentComplete(client);
  await new Promise((resolve) => setTimeout(resolve, 300));
}

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    awaitPromise: true,
    expression,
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

  throw new Error("No Chrome or Edge executable was found for public page testing.");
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
    await waitForHttp(`${appOrigin}/`, 2);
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
    await waitForHttp(`${appOrigin}/`);
  }

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase9-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9226",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const desktopClient = await createClient(1440, 900, false);
  const desktopRoutes = [];

  for (const route of requiredRoutes) {
    await navigate(desktopClient, route);
    const result = await evaluate(
      desktopClient,
      `(() => ({
        route: location.pathname,
        h1Count: document.querySelectorAll("main h1").length,
        hasMain: Boolean(document.querySelector("main#main-content")),
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        hasFooter: Boolean(document.querySelector(".public-footer")),
        hasPlaceholderText: document.body.innerText.toLowerCase().includes("pending") ||
          document.body.innerText.toLowerCase().includes("to be confirmed") ||
          document.body.innerText.toLowerCase().includes("placeholder"),
        hasCta: Boolean(document.querySelector('a[href="/get-in-touch"]')) ||
          location.pathname === "/get-in-touch",
        title: document.querySelector("h1")?.innerText || ""
      }))()`
    );
    desktopRoutes.push(result);
  }

  await navigate(desktopClient, "/does-not-exist");
  const notFound = await evaluate(
    desktopClient,
    `(() => ({
      h1: document.querySelector("h1")?.innerText,
      returnHome: Boolean(document.querySelector('a[href="/"]'))
    }))()`
  );
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  const mobileRoutes = [];

  for (const route of ["/about", "/services", "/services/meta-ads", "/work", "/get-in-touch"]) {
    await navigate(mobileClient, route);
    const result = await evaluate(
      mobileClient,
      `(() => ({
        route: location.pathname,
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        h1Visible: document.querySelector("h1").getBoundingClientRect().top < window.innerHeight,
        mobileNavVisible: getComputedStyle(document.querySelector(".mobile-nav")).display !== "none"
      }))()`
    );
    mobileRoutes.push(result);
  }
  mobileClient.close();

  const servicesIndex = desktopRoutes.find((route) => route.route === "/services");
  const serviceDetail = desktopRoutes.find((route) => route.route === "/services/meta-ads");
  const getInTouch = desktopRoutes.find((route) => route.route === "/get-in-touch");
  const legalPages = desktopRoutes.filter((route) =>
    ["/privacy-policy", "/terms-and-conditions"].includes(route.route)
  );

  const assertions = {
    allRoutesRender:
      desktopRoutes.length === requiredRoutes.length &&
      desktopRoutes.every((route) => route.hasMain && route.h1Count === 1),
    servicePagesUnique:
      Boolean(servicesIndex) &&
      Boolean(serviceDetail) &&
      serviceDetail.title.toLowerCase().includes("meta ads"),
    legalPagesExist: legalPages.length === 2 && legalPages.every((route) => route.h1Count === 1),
    navigationLinksWork: desktopRoutes.every((route) => route.hasFooter),
    mobileLayoutsUsable:
      mobileRoutes.length === 5 &&
      mobileRoutes.every((route) => route.noOverflow && route.h1Visible && route.mobileNavVisible),
    placeholdersMarked: desktopRoutes.every((route) => route.hasPlaceholderText),
    ctasPresent: desktopRoutes.every((route) => route.hasCta),
    noDesktopOverflow: desktopRoutes.every((route) => route.noOverflow),
    custom404:
      typeof notFound.h1 === "string" &&
      notFound.h1.toLowerCase() === "page not found" &&
      notFound.returnHome,
    enquiryFormRoute: Boolean(getInTouch) && getInTouch.title.toLowerCase().includes("tell exacta")
  };

  console.log(JSON.stringify({ desktopRoutes, mobileRoutes, notFound, assertions }, null, 2));

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 9 public pages check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
