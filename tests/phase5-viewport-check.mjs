import { spawn, spawnSync } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appUrl = "http://127.0.0.1:3000/";
const chromeDebugUrl = "http://127.0.0.1:9223";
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
      // Keep waiting until the local service is ready.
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

async function measureViewport(width, height, mobile) {
  const target = await requestChromeJson(
    `/json/new?${encodeURIComponent(appUrl)}`,
    "PUT"
  );
  const client = await connectToTarget(target.webSocketDebuggerUrl);

  try {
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

    const result = await client.send("Runtime.evaluate", {
      returnByValue: true,
      expression: `(() => {
        const root = getComputedStyle(document.documentElement);
        const body = getComputedStyle(document.body);
        const panel =
          document.querySelector(".foundation-panel") ??
          document.querySelector(".home-hero");
        const h1 = document.querySelector("main h1");
        const h1Style = getComputedStyle(h1);
        const cssText = Array.from(document.styleSheets)
          .map((sheet) => {
            try {
              return Array.from(sheet.cssRules)
                .map((rule) => rule.cssText)
                .join("\\n");
            } catch {
              return "";
            }
          })
          .join("\\n");

        return {
          viewport: { width: window.innerWidth, height: window.innerHeight },
          bodyBackground: body.backgroundColor,
          bodyFontFamily: body.fontFamily,
          bodyFontToken: body.getPropertyValue("--font-body").trim(),
          bodyManropeToken: body.getPropertyValue("--font-manrope").trim(),
          primary: root.getPropertyValue("--color-primary").trim(),
          accent: root.getPropertyValue("--color-accent").trim(),
          h1FontFamily: h1Style.fontFamily,
          h1DisplayToken: h1Style.getPropertyValue("--font-display").trim(),
          h1SpaceToken: h1Style.getPropertyValue("--font-space-grotesk").trim(),
          h1FontSize: h1Style.fontSize,
          h1LetterSpacing: h1Style.letterSpacing,
          panelWidth: Math.round(panel.getBoundingClientRect().width),
          pageGutter: root.getPropertyValue("--page-gutter").trim(),
          hasFocusVisible: cssText.includes(":focus-visible"),
          hasReducedMotion: cssText.includes("prefers-reduced-motion")
        };
      })()`
    });

    return result.result.value;
  } finally {
    client.close();
  }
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

  throw new Error("No Chrome or Edge executable was found for viewport testing.");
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

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase5-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9223",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const desktop = await measureViewport(1440, 900, false);
  const mobile = await measureViewport(390, 844, true);
  const desktopFont = Number.parseFloat(desktop.h1FontSize);
  const mobileFont = Number.parseFloat(mobile.h1FontSize);
  const assertions = {
    desktopViewport: desktop.viewport.width === 1440,
    mobileViewport: mobile.viewport.width === 390,
    desktopTypeLargerThanMobile: desktopFont > mobileFont,
    letterSpacingIsZero:
      desktop.h1LetterSpacing === "normal" || desktop.h1LetterSpacing === "0px",
    focusVisiblePresent: desktop.hasFocusVisible && mobile.hasFocusVisible,
    reducedMotionPresent: desktop.hasReducedMotion && mobile.hasReducedMotion,
    displayFontConfigured: desktop.h1FontFamily.toLowerCase().includes("space"),
    bodyFontConfigured: desktop.bodyFontFamily.toLowerCase().includes("manrope"),
    brandTokensPresent:
      desktop.primary === "#090f60" && desktop.accent === "#f4e600"
  };

  console.log(
    JSON.stringify(
      {
        desktop,
        mobile,
        assertions
      },
      null,
      2
    )
  );

  if (Object.values(assertions).some((value) => !value)) {
    throw new Error("Phase 5 viewport assertions failed.");
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
