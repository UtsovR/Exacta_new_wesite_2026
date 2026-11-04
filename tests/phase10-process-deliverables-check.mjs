import { spawn, spawnSync } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3000";
const chromeDebugUrl = "http://127.0.0.1:9227";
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
      // The local server or browser debug endpoint may still be starting.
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
    `/json/new?${encodeURIComponent(`${appOrigin}/process`)}`,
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

async function navigate(client) {
  await client.send("Page.navigate", { url: `${appOrigin}/process` });
  await waitForDocumentComplete(client);
  await new Promise((resolve) => setTimeout(resolve, 500));
}

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    awaitPromise: true,
    expression,
    returnByValue: true
  });

  return result.result.value;
}

async function pressArrowRight(client) {
  await client.send("Input.dispatchKeyEvent", {
    code: "ArrowRight",
    key: "ArrowRight",
    type: "keyDown",
    windowsVirtualKeyCode: 39
  });
  await client.send("Input.dispatchKeyEvent", {
    code: "ArrowRight",
    key: "ArrowRight",
    type: "keyUp",
    windowsVirtualKeyCode: 39
  });
  await new Promise((resolve) => setTimeout(resolve, 150));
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

  throw new Error("No Chrome or Edge executable was found for Phase 10 testing.");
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
    await waitForHttp(`${appOrigin}/process`, 2);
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
    await waitForHttp(`${appOrigin}/process`);
  }

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase10-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9227",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const desktopClient = await createClient(1440, 900, false);
  await navigate(desktopClient);
  const desktop = await evaluate(
    desktopClient,
    `(() => {
      const body = document.body.innerText.toLowerCase();
      const unsupportedPhrases = [
        "guaranteed first position",
        "guaranteed #1",
        "guaranteed number one",
        "guaranteed results",
        "guaranteed rankings"
      ];

      return {
        h1Count: document.querySelectorAll("main h1").length,
        stepCards: document.querySelectorAll(".process-detail-card").length,
        navLinks: document.querySelectorAll(".process-detail__nav a").length,
        deliverableTabs: document.querySelectorAll(".process-deliverables__tabs [role='tab']").length,
        visiblePanelItems: document.querySelectorAll(".process-deliverables-panel__list li").length,
        stickyPosition: getComputedStyle(document.querySelector(".process-detail__sticky")).position,
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        allCardsHaveCheckpoint: Array.from(document.querySelectorAll(".process-detail-card__checkpoint")).length === 7,
        firstNavTarget: document.querySelector(".process-detail__nav a")?.getAttribute("href"),
        disclaimerPresent: body.includes("does not guarantee") && body.includes("fixed rankings"),
        noUnsupportedGuarantees: unsupportedPhrases.every((phrase) => !body.includes(phrase))
      };
    })()`
  );

  await evaluate(
    desktopClient,
    `document.querySelector(".process-deliverables__tabs [role='tab']")?.focus()`
  );
  await pressArrowRight(desktopClient);
  const keyboard = await evaluate(
    desktopClient,
    `(() => ({
      selectedTab: document.querySelector(".process-deliverables__tabs [role='tab'][aria-selected='true']")?.innerText,
      panelTitle: document.querySelector(".process-deliverables__tabs [role='tabpanel']:not([hidden]) .process-deliverables-panel h3")?.innerText
    }))()`
  );
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  await navigate(mobileClient);
  const mobile = await evaluate(
    mobileClient,
    `(() => ({
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      stickyPosition: getComputedStyle(document.querySelector(".process-detail__sticky")).position,
      stepCards: document.querySelectorAll(".process-detail-card").length,
      deliverableTabs: document.querySelectorAll(".process-deliverables__tabs [role='tab']").length,
      h1Visible: document.querySelector("h1").getBoundingClientRect().top < window.innerHeight
    }))()`
  );
  mobileClient.close();

  const assertions = {
    detailedSteps:
      desktop.h1Count === 1 &&
      desktop.stepCards === 7 &&
      desktop.navLinks === 7 &&
      desktop.allCardsHaveCheckpoint &&
      desktop.firstNavTarget === "#process-step-1",
    desktopSticky: desktop.stickyPosition === "sticky",
    mobileNonSticky: mobile.stickyPosition !== "sticky" && mobile.stepCards === 7,
    deliverablesGrouped: desktop.deliverableTabs === 4 && desktop.visiblePanelItems >= 4,
    keyboardTabs:
      keyboard.selectedTab === "Advertising" &&
      keyboard.panelTitle === "Advertising Deliverables",
    noUnsupportedGuarantees: desktop.disclaimerPresent && desktop.noUnsupportedGuarantees,
    responsiveNoOverflow: desktop.noOverflow && mobile.noOverflow && mobile.h1Visible
  };

  console.log(JSON.stringify({ desktop, keyboard, mobile, assertions }, null, 2));

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 10 process and deliverables check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
