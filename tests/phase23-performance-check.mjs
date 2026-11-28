import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3023";
const chromeDebugUrl = "http://127.0.0.1:9240";
const chromeCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
];

function startProcess(command, args, env = {}) {
  return spawn(command, args, {
    cwd: workspaceRoot,
    env: {
      ...process.env,
      ...env
    },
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
      // The local production server or browser debug endpoint may still be starting.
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

async function navigate(client, route, waitMs = 1500) {
  await client.send("Page.navigate", { url: `${appOrigin}${route}` });
  await waitForDocumentComplete(client);
  await new Promise((resolve) => setTimeout(resolve, waitMs));
}

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    awaitPromise: true,
    expression,
    returnByValue: true
  });

  if (result.exceptionDetails) {
    throw new Error(
      result.exceptionDetails.exception?.description ??
        result.exceptionDetails.text ??
        "Browser evaluation failed."
    );
  }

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

  throw new Error("No Chrome or Edge executable was found for performance testing.");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function auditRoute(client, route) {
  await navigate(client, route);

  return evaluate(
    client,
    `(() => {
      const navigation = performance.getEntriesByType("navigation")[0];
      const resources = performance.getEntriesByType("resource").map((entry) => ({
        decodedBodySize: entry.decodedBodySize,
        duration: entry.duration,
        initiatorType: entry.initiatorType,
        name: entry.name,
        transferSize: entry.transferSize
      }));
      const sameOriginResources = resources.filter((entry) => entry.name.startsWith(location.origin));
      const sameOriginScripts = sameOriginResources.filter((entry) =>
        entry.initiatorType === "script" || entry.name.includes("/_next/static/")
      );
      const externalScripts = Array.from(document.scripts)
        .map((script) => script.src)
        .filter((src) => src && !src.startsWith(location.origin));
      const images = Array.from(document.images).map((image) => ({
        complete: image.complete,
        fetchPriority: image.fetchPriority,
        loading: image.loading,
        naturalWidth: image.naturalWidth,
        src: image.currentSrc || image.src,
        visible: image.getClientRects().length > 0
      }));
      const videos = Array.from(document.querySelectorAll("video")).map((video) => ({
        autoplay: video.autoplay,
        hasPoster: Boolean(video.poster),
        preload: video.preload,
        src: video.currentSrc || video.src,
        visible: video.getClientRects().length > 0
      }));

      return {
        domContentLoaded: Math.round(navigation.domContentLoadedEventEnd),
        duration: Math.round(navigation.duration),
        externalScripts,
        footerMotionLoaded: document.querySelector("[data-motion-footer]")?.dataset.motionLoaded ?? null,
        homeMotionLoaded: document.querySelector("[data-motion-root]")?.dataset.motionLoaded ?? null,
        images,
        longTasks: performance.getEntriesByType("longtask").length,
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        resourceCount: resources.length,
        sameOriginBytes: sameOriginResources.reduce((total, entry) => total + entry.transferSize, 0),
        sameOriginScriptBytes: sameOriginScripts.reduce((total, entry) => total + entry.transferSize, 0),
        sameOriginScriptCount: sameOriginScripts.length,
        videos
      };
    })()`
  );
}

let productionServer = null;
let chrome = null;

try {
  await access(path.join(workspaceRoot, ".next", "BUILD_ID")).catch(() => {
    throw new Error("Run `pnpm build` before `pnpm test:performance`.");
  });

  const [
    rootLayout,
    analyticsProvider,
    gsapLoader,
    homeMotion,
    footerMotion,
    optimizedMedia,
    deliveryFile,
    portfolioMedia,
    caseStudyDetail,
    feedbackPage,
    feedbackQuery,
    dashboardQuery,
    portfolioExplorer,
    portfolioFilter,
    packageFile
  ] = await Promise.all([
    readFile(path.join(workspaceRoot, "app", "layout.tsx"), "utf8"),
    readFile(
      path.join(workspaceRoot, "components", "analytics", "AnalyticsProvider.tsx"),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "lib", "animation", "gsap.ts"), "utf8"),
    readFile(
      path.join(workspaceRoot, "components", "animation", "HomeMotionShell.tsx"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "animation", "FooterMotion.tsx"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "public", "OptimizedMedia.tsx"),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "lib", "cloudinary", "delivery.ts"), "utf8"),
    readFile(
      path.join(workspaceRoot, "components", "public", "portfolio", "PortfolioMediaFrame.tsx"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "public", "portfolio", "CaseStudyDetail.tsx"),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "app", "(public)", "feedback", "page.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "features", "feedback", "approved.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "features", "admin", "dashboard.ts"), "utf8"),
    readFile(
      path.join(workspaceRoot, "components", "public", "portfolio", "PortfolioExplorer.tsx"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "public", "portfolio", "PortfolioFilter.tsx"),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "package.json"), "utf8")
  ]);

  const clientComponentMatches = [
    ...homeMotion.matchAll(/"use client"/g),
    ...footerMotion.matchAll(/"use client"/g)
  ];

  const sourceAssertions = {
    analyticsScriptsLazy:
      analyticsProvider.includes('"lazyOnload"') &&
      analyticsProvider.includes("analyticsScriptStrategy") &&
      analyticsProvider.includes("window.dataLayer = window.dataLayer ?? []"),
    buildScriptAvailable: packageFile.includes('"build"') && packageFile.includes('"start"'),
    clientComponentsAudited:
      clientComponentMatches.length === 2 &&
      !portfolioExplorer.includes('"use client"') &&
      portfolioFilter.includes('"use client"') &&
      portfolioFilter.includes("useMemo"),
    cloudinaryModernMedia:
      deliveryFile.includes('"f_auto"') &&
      deliveryFile.includes('"q_auto"') &&
      deliveryFile.includes("srcSet") &&
      optimizedMedia.includes('loading = "lazy"') &&
      optimizedMedia.includes('fetchPriority = "auto"'),
    databaseQueriesBounded:
      feedbackQuery.includes(".limit(12)") &&
      feedbackQuery.includes("select(") &&
      dashboardQuery.includes("Promise.all") &&
      dashboardQuery.includes(".limit(500)"),
    dynamicGsap:
      gsapLoader.includes('import("gsap")') &&
      gsapLoader.includes('import("gsap/ScrollTrigger")') &&
      !gsapLoader.includes('from "gsap"') &&
      homeMotion.includes("loadGsapPlugins") &&
      footerMotion.includes("IntersectionObserver"),
    fontLoading:
      rootLayout.includes('display: "swap"') &&
      rootLayout.includes("preload: true") &&
      rootLayout.includes("adjustFontFallback: true"),
    imagePriorityAndLazyLoading:
      portfolioMedia.includes("priority") &&
      portfolioMedia.includes('fetchPriority={priority ? "high" : "auto"}') &&
      portfolioMedia.includes('loading={priority ? "eager" : "lazy"}') &&
      caseStudyDetail.includes("priority"),
    publicRevalidation: feedbackPage.includes("export const revalidate = 300"),
    videosAreConservative:
      optimizedMedia.includes("poster={posterSrc || undefined}") &&
      optimizedMedia.includes('preload="metadata"') &&
      !optimizedMedia.includes("autoPlay")
  };

  for (const [name, passed] of Object.entries(sourceAssertions)) {
    assert(passed, `Source performance assertion failed: ${name}`);
  }

  try {
    await waitForHttp(`${appOrigin}/`, 2);
  } catch {
    productionServer = startProcess(
      "cmd.exe",
      [
        "/c",
        "npx.cmd",
        "pnpm@11.13.1",
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        "3023"
      ],
      {
        NEXT_PUBLIC_GA_MEASUREMENT_ID: "",
        NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID: "",
        NEXT_PUBLIC_META_PIXEL_ID: "",
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
        SUPABASE_SERVICE_ROLE_KEY: ""
      }
    );
    await waitForHttp(`${appOrigin}/`);
  }

  const chromeProfilePath = path.join(
    workspaceRoot,
    ".next",
    "phase23-chrome-profile"
  );
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9240",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const routeAudits = {};
  for (const route of ["/services", "/", "/work", "/feedback"]) {
    const client = await createClient(1440, 900, false);
    routeAudits[route] = await auditRoute(client, route);
    assert(routeAudits[route], `No performance audit result was returned for ${route}.`);
    client.close();
  }

  const mobileClient = await createClient(390, 844, true);
  const mobileHome = await auditRoute(mobileClient, "/");
  mobileClient.close();

  const reducedMotionClient = await createClient(390, 844, true, true);
  const reducedMotionHome = await auditRoute(reducedMotionClient, "/");
  reducedMotionClient.close();

  const importantRouteAssertions = Object.fromEntries(
    Object.entries(routeAudits).map(([route, audit]) => [
      route,
      audit.noHorizontalOverflow &&
        audit.domContentLoaded < 3500 &&
        audit.duration < 5500 &&
        audit.sameOriginScriptCount <= 28 &&
        audit.sameOriginScriptBytes < 1_200_000 &&
        audit.externalScripts.length === 0 &&
        audit.longTasks <= 8 &&
        audit.videos.every(
          (video) => !video.autoplay && video.preload === "metadata" && video.hasPoster
        )
    ])
  );

  const assertions = {
    importantRoutesFastEnough: Object.values(importantRouteAssertions).every(Boolean),
    homepageMotionLoadsOnlyWhereUsed: routeAudits["/"].homeMotionLoaded === "true",
    nonHomeGsapDeferred:
      routeAudits["/services"].homeMotionLoaded === null &&
      routeAudits["/services"].footerMotionLoaded !== "true",
    mediaStrategy:
      Object.values(routeAudits).every((audit) =>
        audit.images.every(
          (image) =>
            !image.visible ||
            image.loading === "lazy" ||
            image.fetchPriority === "high"
        )
      ),
    mobilePerformance:
      mobileHome.noHorizontalOverflow &&
      mobileHome.domContentLoaded < 4000 &&
      mobileHome.sameOriginScriptBytes < 1_300_000,
    reducedMotionPerformance:
      reducedMotionHome.homeMotionLoaded === "false" &&
      reducedMotionHome.footerMotionLoaded === "false"
  };

  console.log(
    JSON.stringify(
      {
        assertions,
        importantRouteAssertions,
        mobileHome,
        reducedMotionHome,
        routeAudits,
        sourceAssertions
      },
      null,
      2
    )
  );

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 23 performance check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(productionServer);
}
