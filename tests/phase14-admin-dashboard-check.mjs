import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3014";
const chromeDebugUrl = "http://127.0.0.1:9231";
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
    value: "phase14-admin-session"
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

  throw new Error("No Chrome or Edge executable was found for Phase 14 testing.");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

let devServer = null;
let chrome = null;

try {
  const loadingFile = await readFile(
    path.join(workspaceRoot, "app", "admin", "dashboard", "loading.tsx"),
    "utf8"
  );
  const errorFile = await readFile(
    path.join(workspaceRoot, "app", "admin", "dashboard", "error.tsx"),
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
      "3014"
    ],
    {
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      SUPABASE_SERVICE_ROLE_KEY: ""
    }
  );
  await waitForHttp(`${appOrigin}/admin/login`);

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase14-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9231",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const loggedOutClient = await createClient(1440, 900, false);
  await navigate(loggedOutClient, "/admin/dashboard");
  const loggedOut = await evaluate(
    loggedOutClient,
    `(() => ({
      pathname: window.location.pathname,
      search: window.location.search,
      title: document.querySelector("h1")?.innerText ?? "",
      hasDashboardShell: Boolean(document.querySelector(".admin-shell"))
    }))()`
  );
  loggedOutClient.close();

  const desktopClient = await createClient(1440, 900, false);
  await setAdminCookie(desktopClient);
  await navigate(desktopClient, "/admin/dashboard");
  const dashboard = await evaluate(
    desktopClient,
    `(() => {
      const statIds = Array.from(document.querySelectorAll("[data-admin-stat-card]")).map((item) => item.getAttribute("data-admin-stat-card"));
      const body = document.body.innerText;
      return {
        pathname: window.location.pathname,
        h1: document.querySelector("h1")?.innerText ?? "",
        hasShell: Boolean(document.querySelector(".admin-shell")),
        hasSidebar: Boolean(document.querySelector(".admin-sidebar")),
        hasTopbar: Boolean(document.querySelector(".admin-topbar")),
        navItems: document.querySelectorAll(".admin-sidebar__link").length,
        disabledNavItems: document.querySelectorAll(".admin-sidebar__link.is-disabled").length,
        activeNav: document.querySelector('.admin-sidebar__link.is-active')?.textContent ?? "",
        roleVisibility: document.querySelector("[data-admin-role-visibility]")?.textContent ?? "",
        state: document.querySelector("[data-admin-dashboard-state]")?.getAttribute("data-admin-dashboard-state") ?? "",
        stateText: document.querySelector("[data-admin-dashboard-state]")?.textContent ?? "",
        statIds,
        recentEmpty: Boolean(document.querySelector("[data-admin-recent-empty]")),
        sourceEmpty: Boolean(document.querySelector("[data-admin-source-empty]")),
        hasRecentTitle: body.includes("Recent submissions"),
        hasSourceTitle: body.includes("Enquiry source summary"),
        hasLogout: body.includes("Log out"),
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth
      };
    })()`
  );
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  await setAdminCookie(mobileClient);
  await navigate(mobileClient, "/admin/dashboard");
  const mobile = await evaluate(
    mobileClient,
    `(() => ({
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      hasShell: Boolean(document.querySelector(".admin-shell")),
      hasSidebar: Boolean(document.querySelector(".admin-sidebar")),
      statCards: document.querySelectorAll("[data-admin-stat-card]").length,
      topbarVisible: document.querySelector(".admin-topbar").getBoundingClientRect().top < window.innerHeight
    }))()`
  );
  mobileClient.close();

  const requiredStats = [
    "total-enquiries",
    "new-enquiries",
    "contacted-enquiries",
    "converted-enquiries",
    "closed-enquiries",
    "feedback-count",
    "average-rating"
  ];
  const assertions = {
    loggedOutRedirect:
      loggedOut.pathname === "/admin/login" &&
      loggedOut.search.includes("next=%2Fadmin%2Fdashboard") &&
      loggedOut.title.includes("SECURE ADMIN LOGIN") &&
      !loggedOut.hasDashboardShell,
    authenticatedCookieAccess:
      dashboard.pathname === "/admin/dashboard" &&
      dashboard.hasShell &&
      dashboard.hasSidebar &&
      dashboard.hasTopbar &&
      dashboard.h1.toLowerCase() === "overview",
    roleAwareVisibility:
      dashboard.navItems >= 8 &&
      dashboard.disabledNavItems >= 1 &&
      dashboard.activeNav.includes("Dashboard") &&
      dashboard.roleVisibility.includes("Role verification pending"),
    metricsRender:
      requiredStats.every((id) => dashboard.statIds.includes(id)) &&
      dashboard.statIds.length === requiredStats.length,
    overviewStates:
      dashboard.state === "configuration-required" &&
      dashboard.stateText.includes("Supabase project credentials") &&
      dashboard.recentEmpty &&
      dashboard.sourceEmpty &&
      dashboard.hasRecentTitle &&
      dashboard.hasSourceTitle &&
      dashboard.hasLogout,
    loadingAndErrorStates:
      loadingFile.includes("data-admin-loading") &&
      errorFile.includes("data-admin-error"),
    responsive:
      dashboard.noOverflow &&
      mobile.noOverflow &&
      mobile.hasShell &&
      mobile.hasSidebar &&
      mobile.statCards === requiredStats.length &&
      mobile.topbarVisible
  };

  console.log(
    JSON.stringify(
      {
        loggedOut,
        dashboard,
        mobile,
        assertions
      },
      null,
      2
    )
  );

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 14 admin dashboard check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
