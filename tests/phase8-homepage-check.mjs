import { spawn, spawnSync } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appUrl = "http://127.0.0.1:3000/";
const chromeDebugUrl = "http://127.0.0.1:9225";
const chromeCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
];

const requiredSections = [
  "hero",
  "metrics",
  "service-rail",
  "services",
  "process",
  "deliverables",
  "work",
  "why-exacta",
  "team",
  "director",
  "feedback",
  "contact",
  "final-cta",
  "missing-content"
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

  throw new Error("No Chrome or Edge executable was found for homepage testing.");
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

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase8-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9225",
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
      const required = ${JSON.stringify(requiredSections)};
      const sections = Object.fromEntries(required.map((name) => [
        name,
        Boolean(document.querySelector('[data-section="' + name + '"]'))
      ]));
      const primaryCta = document.querySelector('a[href="/get-in-touch"]');
      const secondaryCta = document.querySelector('.home-hero a[href="/work"]');
      primaryCta?.focus();
      const primaryFocused = document.activeElement === primaryCta;
      secondaryCta?.focus();
      const secondaryFocused = document.activeElement === secondaryCta;
      const text = document.body.innerText.toLowerCase();
      return {
        sections,
        h1Count: document.querySelectorAll("main h1").length,
        serviceCards: document.querySelectorAll(".home-service-card").length,
        processSteps: document.querySelectorAll(".home-process-step").length,
        deliverableTabs: document.querySelectorAll(".home-deliverables [role='tab']").length,
        teamCards: document.querySelectorAll(".home-team-card").length,
        projectCards: document.querySelectorAll(".home-project-card").length,
        ctaCount: document.querySelectorAll('a[href="/get-in-touch"]').length,
        exploreWorkCta: Boolean(secondaryCta),
        primaryFocused,
        secondaryFocused,
        metricsPublished:
          text.includes("100+") &&
          text.includes("150+") &&
          text.includes("50+"),
        noHoverOnlyTeamInfo: Array.from(document.querySelectorAll(".home-team-card p"))
          .every((element) => getComputedStyle(element).display !== "none"),
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth
      };
    })()`
  );
  desktopClient.close();

  const tabletClient = await createClient(768, 1024, false);
  const tablet = await evaluate(
    tabletClient,
    `(() => ({
      noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      sectionCount: document.querySelectorAll("main [data-section]").length,
      cardsVisible: Array.from(document.querySelectorAll(".home-service-card, .home-team-card"))
        .every((element) => element.getBoundingClientRect().height > 0)
    }))()`
  );
  tabletClient.close();

  const mobileClient = await createClient(390, 844, true);
  const mobile = await evaluate(
    mobileClient,
    `(() => {
      const content = document.querySelector(".home-hero__content");
      const visual = document.querySelector(".home-hero-visual");
      return {
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        heroContentBeforeVisual:
          content.compareDocumentPosition(visual) & Node.DOCUMENT_POSITION_FOLLOWING,
        heroContentAboveVisual:
          content.getBoundingClientRect().top <= visual.getBoundingClientRect().top,
        ctasVisible: Array.from(document.querySelectorAll(".home-hero a"))
          .every((link) => link.getBoundingClientRect().height >= 40),
        mainMessageVisible: document.querySelector("h1").getBoundingClientRect().top < window.innerHeight,
        missingListItems: document.querySelectorAll(".home-missing li").length
      };
    })()`
  );
  mobileClient.close();

  const assertions = {
    allSectionsPresent: Object.values(desktop.sections).every(Boolean),
    accessibleHeadingStructure: desktop.h1Count === 1,
    coreSectionCounts:
      desktop.serviceCards >= 7 &&
      desktop.processSteps >= 7 &&
      desktop.deliverableTabs >= 4 &&
      desktop.teamCards >= 3 &&
      desktop.projectCards >= 3,
    ctasVisibleAndFocusable:
      desktop.ctaCount >= 2 &&
      desktop.exploreWorkCta &&
      desktop.primaryFocused &&
      desktop.secondaryFocused,
    metricsPublished: desktop.metricsPublished && mobile.missingListItems >= 8,
    noEssentialHoverOnlyContent: desktop.noHoverOnlyTeamInfo,
    responsiveNoOverflow:
      desktop.noHorizontalOverflow &&
      tablet.noHorizontalOverflow &&
      mobile.noHorizontalOverflow,
    tabletLayoutRenders: tablet.sectionCount >= requiredSections.length && tablet.cardsVisible,
    mobileHeroOrder:
      Boolean(mobile.heroContentBeforeVisual) &&
      mobile.heroContentAboveVisual &&
      mobile.mainMessageVisible,
    mobileCtasVisible: mobile.ctasVisible
  };

  console.log(JSON.stringify({ desktop, tablet, mobile, assertions }, null, 2));

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 8 homepage check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
