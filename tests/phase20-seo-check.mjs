import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3020";
const chromeDebugUrl = "http://127.0.0.1:9237";
const chromeCandidates = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
];

const publicRoutes = [
  "/",
  "/about",
  "/services",
  "/services/social-media-marketing",
  "/services/local-ranking",
  "/work",
  "/case-studies",
  "/case-studies/website-transformation",
  "/process",
  "/team",
  "/directors-desk",
  "/feedback",
  "/contact",
  "/get-in-touch",
  "/privacy-policy",
  "/terms-and-conditions"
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
  await new Promise((resolve) => setTimeout(resolve, 900));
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

  throw new Error("No Chrome or Edge executable was found for SEO testing.");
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
    metadataFile,
    jsonLdFile,
    seoIndexFile,
    sitemapFile,
    robotsFile,
    ogImageFile,
    rootLayoutFile,
    publicLayoutFile,
    serviceDetailFile,
    caseDetailFile,
    contactFile,
    feedbackFile,
    optimizedMediaFile,
    portfolioMediaFile,
    packageFile
  ] = await Promise.all([
    readFile(path.join(workspaceRoot, "lib", "seo", "metadata.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "lib", "seo", "json-ld.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "lib", "seo", "index.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "app", "sitemap.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "app", "robots.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "app", "opengraph-image.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "app", "layout.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "app", "(public)", "layout.tsx"), "utf8"),
    readFile(
      path.join(workspaceRoot, "app", "(public)", "services", "[slug]", "page.tsx"),
      "utf8"
    ),
    readFile(
      path.join(
        workspaceRoot,
        "app",
        "(public)",
        "case-studies",
        "[slug]",
        "page.tsx"
      ),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "app", "(public)", "contact", "page.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "app", "(public)", "feedback", "page.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "public", "OptimizedMedia.tsx"), "utf8"),
    readFile(
      path.join(
        workspaceRoot,
        "components",
        "public",
        "portfolio",
        "PortfolioMediaFrame.tsx"
      ),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "package.json"), "utf8")
  ]);

  const sourceAssertions = {
    centralizedSeoExports:
      metadataFile.includes("createPageMetadata") &&
      metadataFile.includes("alternates") &&
      metadataFile.includes("openGraph") &&
      metadataFile.includes("twitter") &&
      seoIndexFile.includes("createRootMetadata") &&
      rootLayoutFile.includes("createRootMetadata"),
    dynamicMetadata:
      serviceDetailFile.includes("createServiceMetadata") &&
      caseDetailFile.includes("createCaseStudyMetadata"),
    sitemapAndRobots:
      sitemapFile.includes("publicPageSeo") &&
      sitemapFile.includes("publishedPortfolioProjects") &&
      robotsFile.includes("disallow") &&
      robotsFile.includes("/admin"),
    structuredData:
      jsonLdFile.includes("Organization") &&
      jsonLdFile.includes("LocalBusiness") &&
      jsonLdFile.includes("ProfessionalService") &&
      jsonLdFile.includes("FAQPage") &&
      jsonLdFile.includes("BreadcrumbList") &&
      jsonLdFile.includes("AggregateRating"),
    pageSchemas:
      publicLayoutFile.includes("SitewideJsonLd") &&
      publicLayoutFile.includes("RouteBreadcrumbs") &&
      contactFile.includes("createFaqPageJsonLd") &&
      feedbackFile.includes("createFeedbackReviewJsonLd"),
    descriptiveAltSupport:
      optimizedMediaFile.includes("alt={alt}") &&
      portfolioMediaFile.includes("aria-label={asset.alt}"),
    socialPreview:
      ogImageFile.includes("ImageResponse") &&
      ogImageFile.includes("Digital Growth"),
    noSeoPackageBloat: !packageFile.includes('"next-seo"')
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
      "3020"
    ]);
    await waitForHttp(`${appOrigin}/`);
  }

  const chromeProfilePath = path.join(
    workspaceRoot,
    ".next",
    "phase20-chrome-profile"
  );
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9237",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const desktopClient = await createClient(1440, 900, false);
  const routeResults = [];

  for (const route of publicRoutes) {
    await navigate(desktopClient, route);
    routeResults.push(
      await evaluate(
        desktopClient,
        `(() => {
          const jsonLd = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
            .flatMap((script) => {
              try {
                const parsed = JSON.parse(script.textContent || "{}");
                return Array.isArray(parsed) ? parsed : [parsed];
              } catch {
                return [];
              }
            });
          const schemaTypes = jsonLd.map((item) => item["@type"]).filter(Boolean);
          const canonical = document.querySelector('link[rel="canonical"]')?.href ?? "";
          const description = document.querySelector('meta[name="description"]')?.content ?? "";
          const ogTitle = document.querySelector('meta[property="og:title"]')?.content ?? "";
          const ogImage = document.querySelector('meta[property="og:image"]')?.content ?? "";
          const twitterCard = document.querySelector('meta[name="twitter:card"]')?.content ?? "";
          const bodyText = document.body.innerText.toLowerCase();

          return {
            route: location.pathname,
            breadcrumbVisible:
              location.pathname === "/" ||
              Boolean(document.querySelector(".route-breadcrumbs [aria-current='page']")),
            canonical,
            contactVisible:
              location.pathname !== "/contact" ||
              document.querySelectorAll(".internal-address span").length >= 5,
            description,
            h1Count: document.querySelectorAll("main h1").length,
            noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
            noUnsupportedGuarantee:
              !bodyText.includes("guaranteed first position") &&
              !bodyText.includes("guaranteed ranking") &&
              !bodyText.includes("guaranteed leads"),
            ogImage,
            ogTitle,
            schemaTypes,
            title: document.title,
            twitterCard
          };
        })()`
      )
    );
  }

  desktopClient.close();

  const serviceResult = routeResults.find(
    (result) => result.route === "/services/social-media-marketing"
  );
  const localRankingResult = routeResults.find(
    (result) => result.route === "/services/local-ranking"
  );
  const contactResult = routeResults.find((result) => result.route === "/contact");
  const teamResult = routeResults.find((result) => result.route === "/team");
  const directorResult = routeResults.find(
    (result) => result.route === "/directors-desk"
  );
  const caseStudyResult = routeResults.find(
    (result) => result.route === "/case-studies/website-transformation"
  );

  const sitemapText = await fetch(`${appOrigin}/sitemap.xml`).then((response) =>
    response.text()
  );
  const robotsText = await fetch(`${appOrigin}/robots.txt`).then((response) =>
    response.text()
  );
  const ogImageResponse = await fetch(`${appOrigin}/opengraph-image`);
  const twitterImageResponse = await fetch(`${appOrigin}/twitter-image`);

  const assertions = {
    publicMetadataComplete: routeResults.every((result) => {
      const canonicalUrl = new URL(result.canonical);

      return (
        result.title.includes("Exacta Web Solution") &&
        result.description.length >= 80 &&
        canonicalUrl.protocol === "https:" &&
        canonicalUrl.pathname === result.route
      );
    }),
    uniquePublicMetadata:
      new Set(routeResults.map((result) => result.title)).size === routeResults.length &&
      new Set(routeResults.map((result) => result.description)).size ===
        routeResults.length,
    publicHeadTagsComplete: routeResults.every(
      (result) =>
        result.ogTitle.includes("Exacta") &&
        result.ogImage.includes("/opengraph-image") &&
        result.twitterCard === "summary_large_image"
    ),
    publicStructureComplete: routeResults.every(
      (result) =>
        result.h1Count === 1 &&
        result.breadcrumbVisible &&
        result.noHorizontalOverflow &&
        result.contactVisible &&
        result.noUnsupportedGuarantee
    ),
    sitewideSchema:
      routeResults[0].schemaTypes.includes("Organization") &&
      routeResults[0].schemaTypes.includes("WebSite") &&
      routeResults[0].schemaTypes.includes("LocalBusiness") &&
      routeResults[0].schemaTypes.includes("ProfessionalService"),
    dynamicSchema:
      serviceResult?.schemaTypes.includes("Service") &&
      serviceResult?.schemaTypes.includes("FAQPage") &&
      localRankingResult?.schemaTypes.includes("Service") &&
      contactResult?.schemaTypes.includes("FAQPage") &&
      teamResult?.schemaTypes.includes("ItemList") &&
      directorResult?.schemaTypes.includes("Person") &&
      caseStudyResult?.schemaTypes.includes("CreativeWork"),
    sitemapComplete:
      sitemapText.includes("/services/social-media-marketing") &&
      sitemapText.includes("/case-studies/website-transformation") &&
      sitemapText.includes("/get-in-touch") &&
      !sitemapText.includes("/admin") &&
      !sitemapText.includes("draft-google-ads-performance"),
    robotsSafe:
      robotsText.includes("Disallow: /admin") &&
      robotsText.includes("/sitemap.xml"),
    socialImages:
      ogImageResponse.ok &&
      twitterImageResponse.ok &&
      ogImageResponse.headers.get("content-type")?.includes("image/png") &&
      twitterImageResponse.headers.get("content-type")?.includes("image/png")
  };

  for (const [name, passed] of Object.entries(assertions)) {
    assert(
      passed,
      `SEO assertion failed: ${name}\n${JSON.stringify(
        {
          assertions,
          routeResults,
          robotsText,
          sitemapExcerpt: sitemapText.slice(0, 1000),
          social: {
            og: ogImageResponse.headers.get("content-type"),
            twitter: twitterImageResponse.headers.get("content-type")
          }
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
        routeCount: routeResults.length,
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
