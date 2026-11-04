import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3016";
const chromeDebugUrl = "http://127.0.0.1:9233";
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
  await client.send("Network.enable");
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
  await new Promise((resolve) => setTimeout(resolve, 700));
}

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    awaitPromise: true,
    expression,
    returnByValue: true
  });

  return result.result.value;
}

async function setAdminCookie(client) {
  await client.send("Network.setCookie", {
    name: "exacta_admin_session",
    path: "/",
    url: appOrigin,
    value: "phase16-admin-session"
  });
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

  throw new Error("No Chrome or Edge executable was found for Phase 16 testing.");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

let devServer = null;
let chrome = null;

try {
  const actionFile = await readFile(
    path.join(workspaceRoot, "features", "admin", "feedback-actions.ts"),
    "utf8"
  );
  const detailPanelFile = await readFile(
    path.join(workspaceRoot, "components", "admin", "FeedbackDetailPanel.tsx"),
    "utf8"
  );
  const tableFile = await readFile(
    path.join(workspaceRoot, "components", "admin", "FeedbackTable.tsx"),
    "utf8"
  );
  const exportRouteFile = await readFile(
    path.join(workspaceRoot, "app", "admin", "feedback", "export", "route.ts"),
    "utf8"
  );
  const approvedFeedbackFile = await readFile(
    path.join(workspaceRoot, "features", "feedback", "approved.ts"),
    "utf8"
  );
  const loadingFile = await readFile(
    path.join(workspaceRoot, "app", "admin", "feedback", "loading.tsx"),
    "utf8"
  );
  const errorFile = await readFile(
    path.join(workspaceRoot, "app", "admin", "feedback", "error.tsx"),
    "utf8"
  );

  devServer = startProcess(
    "cmd.exe",
    [
      "/c",
      "npx.cmd",
      "pnpm@11.13.1",
      "dev",
      "--hostname",
      "127.0.0.1",
      "--port",
      "3016"
    ],
    {
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      SUPABASE_SERVICE_ROLE_KEY: ""
    }
  );
  await waitForHttp(`${appOrigin}/admin/login`);

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase16-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9233",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const loggedOutClient = await createClient(1440, 900, false);
  await navigate(loggedOutClient, "/admin/feedback");
  const loggedOut = await evaluate(
    loggedOutClient,
    `(() => ({
      pathname: window.location.pathname,
      search: window.location.search,
      title: document.querySelector("h1")?.innerText ?? "",
      hasAdminShell: Boolean(document.querySelector(".admin-shell"))
    }))()`
  );
  loggedOutClient.close();

  const desktopClient = await createClient(1440, 900, false);
  await setAdminCookie(desktopClient);
  await navigate(
    desktopClient,
    "/admin/feedback?search=Phase&status=pending&rating=5&service=web-development&dateFrom=2026-01-01&dateTo=2026-12-31"
  );
  const page = await evaluate(
    desktopClient,
    `(() => {
      const body = document.body.innerText;
      const exportLink = document.querySelector("[data-admin-feedback-export]");
      return {
        pathname: window.location.pathname,
        hasShell: Boolean(document.querySelector(".admin-shell")),
        hasFilters: Boolean(document.querySelector("[data-admin-feedback-filters]")),
        state: document.querySelector('[data-admin-state="feedback"]')?.getAttribute("data-admin-state-value") ?? "",
        stateText: document.querySelector('[data-admin-state="feedback"]')?.textContent ?? "",
        searchValue: document.querySelector('[name="search"]')?.value ?? "",
        statusValue: document.querySelector('[name="status"]')?.value ?? "",
        ratingValue: document.querySelector('[name="rating"]')?.value ?? "",
        serviceValue: document.querySelector('[name="service"]')?.value ?? "",
        dateFromValue: document.querySelector('[name="dateFrom"]')?.value ?? "",
        dateToValue: document.querySelector('[name="dateTo"]')?.value ?? "",
        hasStatusOptions: document.querySelectorAll('[name="status"] option').length >= 4,
        hasRatingOptions: document.querySelectorAll('[name="rating"] option').length >= 5,
        hasServiceOptions: document.querySelectorAll('[name="service"] option').length >= 8,
        exportHref: exportLink?.getAttribute("href") ?? "",
        emptyList: Boolean(document.querySelector("[data-admin-feedback-empty]")),
        emptyDetail: Boolean(document.querySelector("[data-admin-feedback-detail-empty]")),
        hasDetailCopy: body.includes("Select a feedback record"),
        hasReset: body.includes("Reset"),
        hasExport: body.includes("Export CSV"),
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth
      };
    })()`
  );
  const exportStatus = await evaluate(
    desktopClient,
    `fetch("/admin/feedback/export?search=Phase").then(async (response) => ({
      status: response.status,
      text: await response.text()
    }))`
  );
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  await setAdminCookie(mobileClient);
  await navigate(mobileClient, "/admin/feedback");
  const mobile = await evaluate(
    mobileClient,
    `(() => ({
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      hasShell: Boolean(document.querySelector(".admin-shell")),
      hasFilters: Boolean(document.querySelector("[data-admin-feedback-filters]")),
      filterWidth: Math.round(document.querySelector("[data-admin-feedback-filters]").getBoundingClientRect().width),
      viewportWidth: window.innerWidth
    }))()`
  );
  mobileClient.close();

  const assertions = {
    loggedOutRedirect:
      loggedOut.pathname === "/admin/login" &&
      loggedOut.search.includes("next=%2Fadmin%2Ffeedback") &&
      loggedOut.title.includes("SECURE ADMIN LOGIN") &&
      !loggedOut.hasAdminShell,
    feedbackPageRenders:
      page.pathname === "/admin/feedback" &&
      page.hasShell &&
      page.hasFilters &&
      page.state === "configuration-required" &&
      page.stateText.includes("Supabase project credentials"),
    filtersReflectQuery:
      page.searchValue === "Phase" &&
      page.statusValue === "pending" &&
      page.ratingValue === "5" &&
      page.serviceValue === "web-development" &&
      page.dateFromValue === "2026-01-01" &&
      page.dateToValue === "2026-12-31" &&
      page.hasStatusOptions &&
      page.hasRatingOptions &&
      page.hasServiceOptions,
    listAndDetailStates:
      page.emptyList &&
      page.emptyDetail &&
      page.hasDetailCopy,
    exportFoundation:
      page.hasExport &&
      page.exportHref.includes("search=Phase") &&
      page.exportHref.includes("status=pending") &&
      page.exportHref.includes("rating=5") &&
      !page.exportHref.includes("selected=") &&
      exportStatus.status === 503 &&
      exportStatus.text.includes("Supabase"),
    actionFoundations:
      actionFile.includes("updateFeedbackStatus") &&
      actionFile.includes("updateFeedbackFeaturedState") &&
      actionFile.includes("feedback_status_updated") &&
      actionFile.includes("feedback_featured_updated") &&
      actionFile.includes("canManageContent") &&
      detailPanelFile.includes("Approve") &&
      detailPanelFile.includes("Reject") &&
      detailPanelFile.includes("Hide") &&
      detailPanelFile.includes("Feature testimonial") &&
      detailPanelFile.includes("consent_to_publish") &&
      tableFile.includes("StarRating") &&
      exportRouteFile.includes("text/csv"),
    publicDisplayGuard:
      approvedFeedbackFile.includes('.eq("approval_status", "approved")') &&
      approvedFeedbackFile.includes('.eq("consent_to_publish", true)'),
    loadingAndErrorStates:
      loadingFile.includes("data-admin-feedback-loading") &&
      errorFile.includes("data-admin-feedback-error"),
    responsive:
      page.noOverflow &&
      mobile.noOverflow &&
      mobile.hasShell &&
      mobile.hasFilters &&
      mobile.filterWidth <= mobile.viewportWidth
  };

  console.log(
    JSON.stringify(
      {
        loggedOut,
        page,
        exportStatus,
        mobile,
        assertions
      },
      null,
      2
    )
  );

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 16 admin feedback check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
