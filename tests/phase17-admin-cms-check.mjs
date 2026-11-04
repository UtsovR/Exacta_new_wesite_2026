import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3017";
const chromeDebugUrl = "http://127.0.0.1:9234";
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
    value: "phase17-admin-session"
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

  throw new Error("No Chrome or Edge executable was found for Phase 17 testing.");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

let devServer = null;
let chrome = null;

try {
  const cmsActionFile = await readFile(
    path.join(workspaceRoot, "features", "admin", "cms-actions.ts"),
    "utf8"
  );
  const cmsDataFile = await readFile(
    path.join(workspaceRoot, "features", "admin", "cms.ts"),
    "utf8"
  );
  const portfolioComponent = await readFile(
    path.join(workspaceRoot, "components", "admin", "PortfolioAdminManager.tsx"),
    "utf8"
  );
  const teamComponent = await readFile(
    path.join(workspaceRoot, "components", "admin", "TeamAdminManager.tsx"),
    "utf8"
  );
  const contentComponent = await readFile(
    path.join(workspaceRoot, "components", "admin", "SiteContentAdminManager.tsx"),
    "utf8"
  );
  const settingsComponent = await readFile(
    path.join(workspaceRoot, "components", "admin", "SiteSettingsAdminManager.tsx"),
    "utf8"
  );
  const dbTypesFile = await readFile(
    path.join(workspaceRoot, "lib", "supabase", "database.types.ts"),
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
      "3017"
    ],
    {
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      SUPABASE_SERVICE_ROLE_KEY: ""
    }
  );
  await waitForHttp(`${appOrigin}/admin/login`);

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase17-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9234",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const loggedOutClient = await createClient(1440, 900, false);
  await navigate(loggedOutClient, "/admin/portfolio");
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

  const pageRoutes = [
    ["/admin/portfolio", "portfolio", "[data-admin-portfolio-manager]"],
    ["/admin/team", "team", "[data-admin-team-manager]"],
    ["/admin/content", "content", "[data-admin-content-manager]"],
    ["/admin/settings", "settings", "[data-admin-settings-manager]"]
  ];
  const pages = {};

  for (const [route, key, selector] of pageRoutes) {
    await navigate(desktopClient, route);
    pages[key] = await evaluate(
      desktopClient,
      `(() => {
        const manager = document.querySelector(${JSON.stringify(selector)});
        return {
          pathname: window.location.pathname,
          hasShell: Boolean(document.querySelector(".admin-shell")),
          hasManager: Boolean(manager),
          state: document.querySelector('[data-admin-state="${key}"]')?.getAttribute("data-admin-state-value") ?? "",
          stateText: document.querySelector('[data-admin-state="${key}"]')?.textContent ?? "",
          formCount: manager ? manager.querySelectorAll("form").length : 0,
          inputCount: manager ? manager.querySelectorAll("input, textarea, select").length : 0,
          noOverflow: document.documentElement.scrollWidth <= window.innerWidth
        };
      })()`
    );
  }

  await navigate(desktopClient, "/admin/portfolio");
  const portfolio = await evaluate(
    desktopClient,
    `(() => ({
      hasProjectForm: Boolean(document.querySelector("[data-admin-portfolio-form]")),
      hasFlagsCopy: document.body.innerText.includes("Publish controls"),
      hasMediaCopy: document.body.innerText.includes("Media metadata"),
      titleField: Boolean(document.querySelector('[name="title"]')),
      slugField: Boolean(document.querySelector('[name="slug"]')),
      serviceField: Boolean(document.querySelector('[name="serviceId"]')),
      publishCheckbox: Boolean(document.querySelector('[name="isPublished"]')),
      featuredCheckbox: Boolean(document.querySelector('[name="isFeatured"]')),
      coverField: Boolean(document.querySelector('[name="coverAssetUrl"]'))
    }))()`
  );

  await navigate(desktopClient, "/admin/team");
  const team = await evaluate(
    desktopClient,
    `(() => ({
      hasTeamForm: Boolean(document.querySelector("[data-admin-team-form]")),
      fullNameField: Boolean(document.querySelector('[name="fullName"]')),
      designationField: Boolean(document.querySelector('[name="designation"]')),
      photoField: Boolean(document.querySelector('[name="photoUrl"]')),
      activeCheckbox: Boolean(document.querySelector('[name="isActive"]')),
      expertiseField: Boolean(document.querySelector('[name="expertise"]'))
    }))()`
  );

  await navigate(desktopClient, "/admin/content");
  const content = await evaluate(
    desktopClient,
    `(() => ({
      hasContentForm: Boolean(document.querySelector("[data-admin-content-form]")),
      keyField: Boolean(document.querySelector('[name="contentKey"]')),
      pageField: Boolean(document.querySelector('[name="page"]')),
      sectionField: Boolean(document.querySelector('[name="section"]')),
      contentField: Boolean(document.querySelector('[name="content"]')),
      seoTitleField: Boolean(document.querySelector('[name="seoTitle"]')),
      seoDescriptionField: Boolean(document.querySelector('[name="seoDescription"]'))
    }))()`
  );

  await navigate(desktopClient, "/admin/settings");
  const settings = await evaluate(
    desktopClient,
    `(() => ({
      hasSettingsForm: Boolean(document.querySelector("[data-admin-settings-form]")),
      companyField: Boolean(document.querySelector('[name="companyName"]')),
      logoField: Boolean(document.querySelector('[name="logoUrl"]')),
      darkLogoField: Boolean(document.querySelector('[name="logoDarkUrl"]')),
      faviconField: Boolean(document.querySelector('[name="faviconUrl"]')),
      contactFields: ["phone", "email", "address", "mapUrl"].every((name) => Boolean(document.querySelector('[name="' + name + '"]'))),
      socialFields: ["instagramUrl", "facebookUrl", "linkedinUrl", "xUrl"].every((name) => Boolean(document.querySelector('[name="' + name + '"]')))
    }))()`
  );
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  await setAdminCookie(mobileClient);
  await navigate(mobileClient, "/admin/portfolio");
  const mobile = await evaluate(
    mobileClient,
    `(() => ({
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      hasShell: Boolean(document.querySelector(".admin-shell")),
      hasConfigurationState: Boolean(document.querySelector('[data-admin-state="portfolio"]')),
      hasManager: Boolean(document.querySelector("[data-admin-portfolio-manager]")),
      managerWidth: document.querySelector("[data-admin-portfolio-manager]")
        ? Math.round(document.querySelector("[data-admin-portfolio-manager]").getBoundingClientRect().width)
        : 0,
      viewportWidth: window.innerWidth
    }))()`
  );
  mobileClient.close();

  const assertions = {
    loggedOutRedirect:
      loggedOut.pathname === "/admin/login" &&
      loggedOut.search.includes("next=%2Fadmin%2Fportfolio") &&
      loggedOut.title.includes("SECURE ADMIN LOGIN") &&
      !loggedOut.hasAdminShell,
    pagesRender:
      Object.values(pages).every(
        (page) =>
          page.hasShell &&
          !page.hasManager &&
          page.state === "configuration-required" &&
          page.stateText.includes("Supabase project credentials") &&
          page.formCount === 0 &&
          page.inputCount === 0 &&
          page.noOverflow
      ),
    configurationGuards:
      !portfolio.hasProjectForm &&
      !portfolio.titleField &&
      !portfolio.publishCheckbox &&
      !team.hasTeamForm &&
      !team.fullNameField &&
      !content.hasContentForm &&
      !content.keyField &&
      !settings.hasSettingsForm &&
      !settings.companyField,
    actionFoundations:
      cmsActionFile.includes("upsertPortfolioProject") &&
      cmsActionFile.includes("updatePortfolioProjectFlags") &&
      cmsActionFile.includes("upsertPortfolioAsset") &&
      cmsActionFile.includes("upsertTeamMember") &&
      cmsActionFile.includes("updateTeamMemberActiveState") &&
      cmsActionFile.includes("upsertSiteContent") &&
      cmsActionFile.includes("upsertSiteSettings") &&
      cmsActionFile.includes("portfolio_project_created") &&
      cmsActionFile.includes("team_member_updated") &&
      cmsActionFile.includes("site_content_updated") &&
      cmsActionFile.includes("site_settings_updated") &&
      cmsActionFile.includes("revalidateCmsPaths") &&
      cmsActionFile.includes("canManageContent") &&
      cmsActionFile.includes("canManageAdministrators") &&
      !cmsActionFile.includes(".delete("),
    dataFoundations:
      cmsDataFile.includes("getAdminPortfolio") &&
      cmsDataFile.includes("getAdminTeam") &&
      cmsDataFile.includes("getAdminSiteContent") &&
      cmsDataFile.includes("getAdminSiteSettings") &&
      cmsDataFile.includes("settings") &&
      cmsDataFile.includes("content"),
    componentFoundations:
      portfolioComponent.includes("data-admin-portfolio-form") &&
      portfolioComponent.includes("data-admin-portfolio-asset-form") &&
      teamComponent.includes("data-admin-team-form") &&
      contentComponent.includes("data-admin-content-form") &&
      settingsComponent.includes("data-admin-settings-form"),
    typeMapUpdated:
      dbTypesFile.includes("cover_asset_url") &&
      dbTypesFile.includes("photo_url") &&
      dbTypesFile.includes("portfolio_url") &&
      dbTypesFile.includes("seo_title") &&
      dbTypesFile.includes("logo_dark_url"),
    responsive:
      mobile.noOverflow &&
      mobile.hasShell &&
      mobile.hasConfigurationState &&
      !mobile.hasManager &&
      mobile.managerWidth <= mobile.viewportWidth
  };

  console.log(
    JSON.stringify(
      {
        loggedOut,
        pages,
        portfolio,
        team,
        content,
        settings,
        mobile,
        assertions
      },
      null,
      2
    )
  );

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 17 admin CMS check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
