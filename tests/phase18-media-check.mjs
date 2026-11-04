import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3018";
const chromeDebugUrl = "http://127.0.0.1:9235";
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
    value: "phase18-admin-session"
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

  throw new Error("No Chrome or Edge executable was found for Phase 18 testing.");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function runValidationRuntimeCheck() {
  const script = `
    import("./lib/cloudinary/validation.ts").then((module) => {
      const valid = module.validatePublicMediaInput({
        altText: "Approved image alt text",
        assetType: "image",
        fileSize: 1024,
        mimeType: "image/webp"
      });
      const invalidType = module.validatePublicMediaInput({
        altText: "Approved image alt text",
        assetType: "image",
        fileSize: 1024,
        mimeType: "image/svg+xml"
      });
      const oversized = module.validatePublicMediaInput({
        altText: "Approved image alt text",
        assetType: "image",
        fileSize: module.mediaSizeLimits.image + 1,
        mimeType: "image/webp"
      });
      const missingAlt = module.validatePublicMediaInput({
        altText: "",
        assetType: "video",
        fileSize: 1024,
        mimeType: "video/mp4"
      });
      const badDimensions = module.validatePublicMediaInput({
        altText: "Approved image alt text",
        assetType: "image",
        fileSize: 1024,
        height: 9000,
        mimeType: "image/webp",
        width: 9000
      });

      console.log(JSON.stringify({
        badDimensionsRejected: !badDimensions.ok,
        invalidTypeRejected: !invalidType.ok,
        missingAltRejected: !missingAlt.ok,
        oversizedRejected: !oversized.ok,
        validAccepted: valid.ok
      }));
    }).catch((error) => {
      console.error(error);
      process.exit(1);
    });
  `;
  const result = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "-e", script],
    {
      cwd: workspaceRoot,
      encoding: "utf8"
    }
  );

  if (result.status !== 0) {
    throw new Error(result.stderr || "Validation runtime check failed.");
  }

  return JSON.parse(result.stdout.trim());
}

let devServer = null;
let chrome = null;

try {
  const [
    configFile,
    signingFile,
    validationFile,
    deliveryFile,
    mediaActionFile,
    cmsActionFile,
    optimizedMediaFile,
    portfolioFrameFile,
    portfolioAdminFile,
    teamAdminFile,
    privateStorageFile
  ] = await Promise.all([
    readFile(path.join(workspaceRoot, "lib", "cloudinary", "config.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "lib", "cloudinary", "signing.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "lib", "cloudinary", "validation.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "lib", "cloudinary", "delivery.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "features", "admin", "media-actions.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "features", "admin", "cms-actions.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "public", "OptimizedMedia.tsx"), "utf8"),
    readFile(
      path.join(workspaceRoot, "components", "public", "portfolio", "PortfolioMediaFrame.tsx"),
      "utf8"
    ),
    readFile(
      path.join(workspaceRoot, "components", "admin", "PortfolioAdminManager.tsx"),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "components", "admin", "TeamAdminManager.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "lib", "storage", "private-documents.ts"), "utf8")
  ]);
  const runtimeValidation = runValidationRuntimeCheck();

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
      "3018"
    ],
    {
      CLOUDINARY_API_KEY: "",
      CLOUDINARY_API_SECRET: "",
      CLOUDINARY_CLOUD_NAME: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      SUPABASE_SERVICE_ROLE_KEY: ""
    }
  );
  await waitForHttp(`${appOrigin}/work`);

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase18-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9235",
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
  const publicPortfolio = await evaluate(
    desktopClient,
    `(() => ({
      hasPortfolioMedia: Boolean(document.querySelector(".portfolio-media")),
      hasPlaceholderFallback: Boolean(document.querySelector(".portfolio-media--placeholder")),
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      projectCards: document.querySelectorAll("[data-project-card]").length
    }))()`
  );

  await setAdminCookie(desktopClient);
  await navigate(desktopClient, "/admin/portfolio");
  const adminPortfolio = await evaluate(
    desktopClient,
    `(() => ({
      hasConfigurationState: Boolean(document.querySelector('[data-admin-state="portfolio"]')),
      hasManager: Boolean(document.querySelector("[data-admin-portfolio-manager]")),
      hasCloudinaryPublicIdField: Boolean(document.querySelector("[data-cloudinary-public-id-field]")),
      hasMimeTypeField: Boolean(document.querySelector('[name="mimeType"]')),
      hasFileSizeField: Boolean(document.querySelector('[name="fileSize"]')),
      hasDimensionFields: Boolean(document.querySelector('[name="width"]')) && Boolean(document.querySelector('[name="height"]')),
      altRequired: Boolean(document.querySelector("[data-admin-media-alt-required][required]")),
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth
    }))()`
  );

  const mobileClient = await createClient(390, 844, true);
  await navigate(mobileClient, "/work");
  const mobile = await evaluate(
    mobileClient,
    `(() => ({
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      hasPortfolioMedia: Boolean(document.querySelector(".portfolio-media")),
      viewportWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth
    }))()`
  );

  const sourceChecks = {
    actionProtection:
      mediaActionFile.includes("getCurrentAdminProfile") &&
      mediaActionFile.includes("canManageContent") &&
      mediaActionFile.includes("configuration-required") &&
      !mediaActionFile.includes("SUPABASE_SERVICE_ROLE_KEY"),
    adminMetadata:
      portfolioAdminFile.includes("data-cloudinary-public-id-field") &&
      portfolioAdminFile.includes('name="mimeType"') &&
      portfolioAdminFile.includes('name="fileSize"') &&
      portfolioAdminFile.includes("data-admin-media-alt-required") &&
      teamAdminFile.includes('name="photoAssetId"'),
    cmsValidation:
      cmsActionFile.includes("validatePublicMediaInput") &&
      cmsActionFile.includes("isSafeRemoteMediaUrl") &&
      cmsActionFile.includes("photo_asset_id") &&
      cmsActionFile.includes("assetType === \"image\" || assetType === \"video\""),
    config:
      configFile.includes("CLOUDINARY_CLOUD_NAME") &&
      configFile.includes("CLOUDINARY_API_KEY") &&
      configFile.includes("CLOUDINARY_API_SECRET") &&
      configFile.includes("getCloudinaryMissingMessage"),
    delivery:
      deliveryFile.includes("f_auto") &&
      deliveryFile.includes("q_auto") &&
      deliveryFile.includes("srcSet") &&
      deliveryFile.includes("so_auto"),
    optimizedComponent:
      optimizedMediaFile.includes("data-optimized-media=\"image\"") &&
      optimizedMediaFile.includes("<picture") &&
      optimizedMediaFile.includes("poster={posterSrc || undefined}") &&
      portfolioFrameFile.includes("OptimizedImage") &&
      portfolioFrameFile.includes("OptimizedVideo"),
    privateStorage:
      privateStorageFile.includes("private-documents") &&
      privateStorageFile.includes("privateDocumentMaxBytes") &&
      privateStorageFile.includes("isAllowedPrivateDocumentMimeType"),
    signing:
      signingFile.includes("createHash(\"sha1\")") &&
      signingFile.includes("public_id") &&
      signingFile.includes("context") &&
      signingFile.includes("uploadUrl") &&
      signingFile.includes("validatePublicMediaInput"),
    validation:
      validationFile.includes("publicImageMimeTypes") &&
      validationFile.includes("publicVideoMimeTypes") &&
      validationFile.includes("mediaSizeLimits") &&
      validationFile.includes("Alt text is required") &&
      validationFile.includes("File size is required")
  };

  const results = {
    adminPortfolio,
    mobile,
    publicPortfolio,
    runtimeValidation,
    sourceChecks
  };

  const assertions = {
    actionProtection: sourceChecks.actionProtection,
    adminMetadata:
      sourceChecks.adminMetadata &&
      adminPortfolio.hasConfigurationState &&
      !adminPortfolio.hasManager,
    cmsValidation: sourceChecks.cmsValidation,
    cloudinaryConfig: sourceChecks.config,
    deliveryHelpers: sourceChecks.delivery,
    optimizedRendering:
      sourceChecks.optimizedComponent &&
      publicPortfolio.hasPortfolioMedia &&
      publicPortfolio.hasPlaceholderFallback,
    privateStorage: sourceChecks.privateStorage,
    responsive: publicPortfolio.noOverflow && adminPortfolio.noOverflow && mobile.noOverflow,
    signing: sourceChecks.signing,
    validation:
      sourceChecks.validation &&
      runtimeValidation.validAccepted &&
      runtimeValidation.invalidTypeRejected &&
      runtimeValidation.oversizedRejected &&
      runtimeValidation.missingAltRejected &&
      runtimeValidation.badDimensionsRejected
  };

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 18 media check failed: ${name}`);
  }

  console.log(JSON.stringify({ assertions, results }, null, 2));

  desktopClient.close();
  mobileClient.close();
} finally {
  killTree(chrome);
  killTree(devServer);
}
