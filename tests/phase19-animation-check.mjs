import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3019";
const chromeDebugUrl = "http://127.0.0.1:9236";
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

async function waitForHttp(url, attempts = 80) {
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
    const events = new Map();
    let nextId = 1;

    socket.addEventListener("open", () => {
      resolve({
        close() {
          socket.close();
        },
        on(method, callback) {
          const callbacks = events.get(method) ?? [];
          callbacks.push(callback);
          events.set(method, callbacks);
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

      if (message.method && events.has(message.method)) {
        for (const callback of events.get(message.method)) {
          callback(message.params);
        }
      }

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
  for (let attempt = 0; attempt < 50; attempt += 1) {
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

async function createClient(width, height, mobile, reducedMotion = false) {
  const target = await requestChromeJson(
    `/json/new?${encodeURIComponent(appOrigin)}`,
    "PUT"
  );
  const client = await connectToTarget(target.webSocketDebuggerUrl);
  await client.send("Page.enable");
  await client.send("Runtime.enable");
  await client.send("Network.enable");
  await client.send("Log.enable");
  await client.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile
  });
  await client.send("Emulation.setEmulatedMedia", {
    features: [
      {
        name: "prefers-reduced-motion",
        value: reducedMotion ? "reduce" : "no-preference"
      }
    ]
  });

  return client;
}

async function navigate(client, route) {
  await client.send("Page.navigate", { url: `${appOrigin}${route}` });
  await waitForDocumentComplete(client);
  await new Promise((resolve) => setTimeout(resolve, 1300));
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

  throw new Error("No Chrome or Edge executable was found for animation testing.");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

let devServer = null;
let chrome = null;

try {
  const [
    packageFile,
    gsapFile,
    reducedMotionFile,
    homeMotionFile,
    footerMotionFile,
    homePageFile,
    metricFile,
    processFile,
    tabsFile,
    componentStyles,
    homeStyles,
    shellStyles
  ] = await Promise.all([
    readFile(path.join(workspaceRoot, "package.json"), "utf8"),
    readFile(path.join(workspaceRoot, "lib", "animation", "gsap.ts"), "utf8"),
    readFile(
      path.join(workspaceRoot, "components", "animation", "useReducedMotion.ts"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "animation", "HomeMotionShell.tsx"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "animation", "FooterMotion.tsx"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "public", "home", "HomePage.tsx"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "public", "home", "MetricStrip.tsx"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "public", "home", "ProcessTimeline.tsx"),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "components", "ui", "Tabs.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "styles", "components.css"), "utf8"),
    readFile(path.join(workspaceRoot, "styles", "home.css"), "utf8"),
    readFile(path.join(workspaceRoot, "styles", "public-shell.css"), "utf8")
  ]);

  const sourceAssertions = {
    gsapDependency:
      packageFile.includes('"gsap"') && packageFile.includes('"@gsap/react"'),
    gsapPluginSetup:
      gsapFile.includes('import("gsap")') &&
      gsapFile.includes('import("gsap/ScrollTrigger")') &&
      gsapFile.includes("registerPlugin"),
    reducedMotionHook:
      reducedMotionFile.includes("prefers-reduced-motion") &&
      reducedMotionFile.includes("matchMedia") &&
      reducedMotionFile.includes("removeEventListener"),
    homepageScopedMotion:
      homePageFile.includes("HomeMotionShell") &&
      homeMotionFile.includes("loadGsapPlugins") &&
      homeMotionFile.includes("useEffect") &&
      homeMotionFile.includes("trigger.kill()"),
    scrollTriggerWithoutHijacking:
      homeMotionFile.includes("ScrollTrigger.batch") &&
      homeMotionFile.includes("ScrollTrigger.create") &&
      !homeMotionFile.includes("pin: true") &&
      !homeMotionFile.includes("scrollTo"),
    metricCountUp: metricFile.includes("data-count-up"),
    processProgress:
      processFile.includes("data-process-progress") &&
      homeStyles.includes(".home-process__progress"),
    tabTransitions:
      tabsFile.includes("data-tab-transition") &&
      componentStyles.includes("ui-tab-panel-enter"),
    cardAndButtonMotion:
      componentStyles.includes(".ui-button:hover .ui-button__icon:last-child") &&
      homeStyles.includes(".home-project-card:hover") &&
      homeStyles.includes(".home-team-card:hover"),
    footerMotion:
      footerMotionFile.includes("data-motion-footer") &&
      footerMotionFile.includes("IntersectionObserver") &&
      footerMotionFile.includes("loadGsapPlugins") &&
      footerMotionFile.includes("ScrollTrigger.batch") &&
      shellStyles.includes("public-footer-line-enter"),
    reducedMotionCss:
      homeStyles.includes("@media (prefers-reduced-motion: reduce)") &&
      shellStyles.includes("@media (prefers-reduced-motion: reduce)")
  };

  for (const [name, passed] of Object.entries(sourceAssertions)) {
    assert(passed, `Source assertion failed: ${name}`);
  }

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
      "3019"
    ]);
    await waitForHttp(`${appOrigin}/`);
  }

  const chromeProfilePath = path.join(
    workspaceRoot,
    ".next",
    "phase19-chrome-profile"
  );
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9236",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const desktopErrors = [];
  const desktopClient = await createClient(1440, 900, false);
  desktopClient.on("Runtime.exceptionThrown", (params) => {
    desktopErrors.push(params.exceptionDetails?.text ?? "Runtime exception");
  });
  await navigate(desktopClient, "/");
  const desktop = await evaluate(
    desktopClient,
    `(async () => {
      const root = document.querySelector("[data-motion-root]");
      const progress = document.querySelector("[data-process-progress]");
      const track = document.querySelector(".home-service-rail__track");
      const tabs = document.querySelector("[data-tab-transition]");
      const secondTab = tabs?.querySelectorAll("[role='tab']")[1];
      secondTab?.click();
      await new Promise((resolve) => setTimeout(resolve, 80));
      const activePanel = tabs?.querySelector(".ui-tabs__panel[data-active='true']");
      document.documentElement.style.scrollBehavior = "auto";
      document.querySelector(".home-process__steps")?.scrollIntoView({
        behavior: "instant",
        block: "center"
      });
      await new Promise((resolve) => setTimeout(resolve, 700));
      const processRect = document.querySelector(".home-process")?.getBoundingClientRect();
      const stepsRect = document.querySelector(".home-process__steps")?.getBoundingClientRect();
      const progressTransform = getComputedStyle(progress).transform;
      const progressHeight = progress?.getBoundingClientRect().height ?? 0;
      const geometry = {
        progressHeight,
        processBottom: processRect?.bottom ?? null,
        processTop: processRect?.top ?? null,
        scrollY: window.scrollY,
        stepsBottom: stepsRect?.bottom ?? null,
        stepsTop: stepsRect?.top ?? null
      };
      window.scrollTo({
        behavior: "instant",
        top: document.documentElement.scrollHeight
      });
      await new Promise((resolve) => setTimeout(resolve, 350));
      const footer = document.querySelector("[data-motion-footer]");

      return {
        activeTabTransition:
          Boolean(activePanel) &&
          getComputedStyle(activePanel).animationName === "ui-tab-panel-enter",
        contentVisible:
          document.querySelector("h1")?.getBoundingClientRect().height > 0 &&
          Array.from(document.querySelectorAll(".home-project-card, .home-team-card"))
            .every((element) => element.getBoundingClientRect().height > 0),
        footerMotion: Boolean(footer) && footer.dataset.reducedMotion === "false",
        mainCount: document.querySelectorAll("main#main-content").length,
        motionRoot: Boolean(root) && root.dataset.reducedMotion === "false",
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        progressAnimated:
          Boolean(progress) && (() => {
            if (progressTransform === "none") {
              return false;
            }

            const values = progressTransform.match(/matrix\\(([^)]+)\\)/)?.[1]
              ?.split(",")
              .map((value) => Number(value.trim()));

            return Number.isFinite(values?.[3]) && values[3] > 0;
          })(),
        processGeometry: {
          ...geometry
        },
        progressTransform,
        railAnimation: getComputedStyle(track).animationName === "home-rail-scroll"
      };
    })()`
  );

  await navigate(desktopClient, "/work");
  const afterRoute = await evaluate(
    desktopClient,
    `(() => ({
      noHomeMotionRoot: document.querySelectorAll("[data-motion-root]").length === 0,
      workPageVisible: Boolean(document.querySelector("main#main-content"))
    }))()`
  );
  await navigate(desktopClient, "/");
  const afterBack = await evaluate(
    desktopClient,
    `(() => ({
      singleMotionRoot: document.querySelectorAll("[data-motion-root]").length === 1,
      singleMain: document.querySelectorAll("main#main-content").length === 1
    }))()`
  );
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  await navigate(mobileClient, "/");
  const mobile = await evaluate(
    mobileClient,
    `(() => ({
      heroVisible: document.querySelector(".home-hero")?.getBoundingClientRect().height > 0,
      cardsVisible: Array.from(document.querySelectorAll(".home-service-card, .home-team-card"))
        .every((element) => element.getBoundingClientRect().height > 0),
      noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      processProgressPresent: Boolean(document.querySelector("[data-process-progress]")),
      touchTargetsStable: Array.from(document.querySelectorAll(".ui-button, .ui-tabs__tab"))
        .filter((element) => {
          const rect = element.getBoundingClientRect();

          return rect.width > 0 && rect.height > 0;
        })
        .every((element) => element.getBoundingClientRect().height >= 40)
    }))()`
  );
  mobileClient.close();

  const reducedClient = await createClient(1440, 900, false, true);
  await navigate(reducedClient, "/");
  const reduced = await evaluate(
    reducedClient,
    `(() => {
      const root = document.querySelector("[data-motion-root]");
      const track = document.querySelector(".home-service-rail__track");
      const progress = document.querySelector("[data-process-progress]");

      return {
        contentVisible: document.querySelector("h1")?.getBoundingClientRect().height > 0,
        motionFlag: root?.dataset.reducedMotion === "true",
        progressStatic: getComputedStyle(progress).transform === "none",
        railStatic:
          getComputedStyle(track).animationName === "none" ||
          getComputedStyle(track).animationDuration === "0.01ms"
      };
    })()`
  );
  reducedClient.close();

  const assertions = {
    desktopMotion:
      desktop.motionRoot &&
      desktop.contentVisible &&
      desktop.railAnimation &&
      desktop.progressAnimated &&
      desktop.activeTabTransition &&
      desktop.footerMotion &&
      desktop.mainCount === 1 &&
      desktop.noHorizontalOverflow,
    routeCleanup:
      afterRoute.noHomeMotionRoot &&
      afterRoute.workPageVisible &&
      afterBack.singleMotionRoot &&
      afterBack.singleMain &&
      desktopErrors.length === 0,
    mobilePerformance:
      mobile.heroVisible &&
      mobile.cardsVisible &&
      mobile.noHorizontalOverflow &&
      mobile.processProgressPresent &&
      mobile.touchTargetsStable,
    reducedMotion:
      reduced.motionFlag &&
      reduced.contentVisible &&
      reduced.progressStatic &&
      reduced.railStatic
  };

  for (const [name, passed] of Object.entries(assertions)) {
    assert(
      passed,
      `Browser assertion failed: ${name}\n${JSON.stringify(
        {
          afterBack,
          afterRoute,
          desktop,
          desktopErrors,
          mobile,
          reduced
        },
        null,
        2
      )}`
    );
  }

  console.log(
    JSON.stringify(
      {
        assertions,
        sourceAssertions
      },
      null,
      2
    )
  );
} finally {
  killTree(chrome);
  killTree(devServer);
}
