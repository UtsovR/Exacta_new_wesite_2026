import { spawn, spawnSync } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3000";
const chromeDebugUrl = "http://127.0.0.1:9228";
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

async function findChromeExecutable() {
  for (const candidate of chromeCandidates) {
    try {
      await access(candidate);
      return candidate;
    } catch {
      // Try the next known browser location.
    }
  }

  throw new Error("No Chrome or Edge executable was found for Phase 11 testing.");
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
    await waitForHttp(`${appOrigin}/work`, 2);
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
    await waitForHttp(`${appOrigin}/work`);
  }

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase11-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9228",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const desktopClient = await createClient(1440, 900, false);
  await navigate(desktopClient, "/work");
  const workInitial = await evaluate(
    desktopClient,
    `(() => {
      const body = document.body.innerText;
      const links = Array.from(document.querySelectorAll('a[href^="/case-studies/"]')).map((link) => link.getAttribute("href"));

      return {
        filterCount: document.querySelectorAll("[data-category-filter]").length,
        projectCards: document.querySelectorAll("[data-project-card]").length,
        featuredColumn: getComputedStyle(document.querySelector("[data-project-card]")).gridColumnStart,
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        links,
        hasVideoPendingNote: body.includes("Muted video preview pending approval"),
        hidesDraftProject: !body.includes("Draft Google Ads performance") && !links.includes("/case-studies/draft-google-ads-performance")
      };
    })()`
  );

  await evaluate(
    desktopClient,
    `document.querySelector('[data-category-filter="meta-ads"]')?.click()`
  );
  await new Promise((resolve) => setTimeout(resolve, 250));
  const filtered = await evaluate(
    desktopClient,
    `(() => ({
      activeFilter: document.querySelector('[data-category-filter="meta-ads"]')?.getAttribute("aria-pressed"),
      featuredColumn: getComputedStyle(document.querySelector("[data-project-card]")).gridColumnStart,
      projectCards: document.querySelectorAll("[data-project-card]").length,
      slugs: Array.from(document.querySelectorAll("[data-project-card]")).map((card) => card.getAttribute("data-project-slug")),
      countText: document.querySelector(".portfolio-explorer__count")?.innerText
    }))()`
  );

  await navigate(desktopClient, "/case-studies/website-transformation");
  const caseStudy = await evaluate(
    desktopClient,
    `(() => {
      const body = document.body.innerText;
      const sections = ["hero", "challenge", "objective", "strategy", "execution", "deliverables", "results", "gallery", "testimonial", "next-project"];

      return {
        h1Count: document.querySelectorAll("main h1").length,
        sectionsPresent: sections.every((section) => Boolean(document.querySelector('[data-case-section="' + section + '"]'))),
        deliverableCount: document.querySelectorAll('[data-case-section="deliverables"] li').length,
        galleryItems: document.querySelectorAll('[data-case-section="gallery"] .portfolio-media').length,
        nextProjectLink: Boolean(document.querySelector('[data-case-section="next-project"] a[href^="/case-studies/"]')),
        resultsPending: body.includes("Verified results pending approval"),
        hidesUnverifiedResults: !body.includes("215% traffic growth unverified") && !body.includes("9.4x ROAS unapproved") && !body.includes("Number one local ranking unverified"),
        hasFooter: Boolean(document.querySelector(".public-footer")),
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth
      };
    })()`
  );

  await navigate(desktopClient, "/case-studies/draft-google-ads-performance");
  const draftRoute = await evaluate(
    desktopClient,
    `(() => ({
      h1: document.querySelector("h1")?.innerText.toLowerCase(),
      draftHidden: !document.body.innerText.includes("Draft Google Ads performance")
    }))()`
  );
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  await navigate(mobileClient, "/work");
  const mobileWork = await evaluate(
    mobileClient,
    `(() => ({
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      h1Visible: document.querySelector("h1").getBoundingClientRect().top < window.innerHeight,
      filterCount: document.querySelectorAll("[data-category-filter]").length,
      projectCards: document.querySelectorAll("[data-project-card]").length,
      firstCardWidth: Math.round(document.querySelector("[data-project-card]").getBoundingClientRect().width),
      viewportWidth: window.innerWidth
    }))()`
  );
  mobileClient.close();

  const assertions = {
    portfolioGrid:
      workInitial.projectCards === 4 &&
      workInitial.featuredColumn === "span 2" &&
      workInitial.filterCount === 10 &&
      workInitial.links.length === 4,
    filtersWork:
      filtered.activeFilter === "true" &&
      filtered.featuredColumn === "span 2" &&
      filtered.projectCards === 1 &&
      filtered.slugs.includes("monthly-content-campaign") &&
      filtered.countText.includes("1 approved project"),
    mediaSupport: workInitial.hasVideoPendingNote,
    unpublishedHidden: workInitial.hidesDraftProject && draftRoute.draftHidden,
    draftRouteNotFound: draftRoute.h1 === "page not found",
    caseStudySections:
      caseStudy.h1Count === 1 &&
      caseStudy.sectionsPresent &&
      caseStudy.deliverableCount >= 4 &&
      caseStudy.galleryItems >= 3 &&
      caseStudy.nextProjectLink,
    verifiedResultsOnly: caseStudy.resultsPending && caseStudy.hidesUnverifiedResults,
    responsive:
      workInitial.noOverflow &&
      caseStudy.noOverflow &&
      mobileWork.noOverflow &&
      mobileWork.h1Visible &&
      mobileWork.projectCards === 4 &&
      mobileWork.firstCardWidth <= mobileWork.viewportWidth
  };

  console.log(
    JSON.stringify(
      { workInitial, filtered, caseStudy, draftRoute, mobileWork, assertions },
      null,
      2
    )
  );

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 11 portfolio check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
