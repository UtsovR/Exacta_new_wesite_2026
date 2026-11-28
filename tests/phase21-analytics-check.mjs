import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3021";
const chromeDebugUrl = "http://127.0.0.1:9238";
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
  await new Promise((resolve) => setTimeout(resolve, 1000));
}

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    awaitPromise: true,
    expression,
    returnByValue: true
  });

  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  }
  return result.result.value;
}

async function waitForEvent(client, eventName, pagePath) {
  const pathCheck = pagePath ? ` && event.payload.page_path === ${JSON.stringify(pagePath)}` : "";
  for (let attempt = 0; attempt < 250; attempt += 1) {
    const found = await evaluate(
      client,
      `Boolean(window.__exactaAnalyticsEvents?.some((event) => event.name === ${JSON.stringify(
        eventName
      )}${pathCheck}))`
    );

    if (found) {
      return true;
    }

    await new Promise((resolve) => setTimeout(resolve, 120));
  }

  throw new Error(`Timed out waiting for ${eventName} on ${pagePath ?? "the current page"}.`);
}

async function collectEvents(client, bucket) {
  const events = await evaluate(
    client,
    `window.__exactaAnalyticsEvents ?? []`
  );
  bucket.push(...events);
}

async function waitForStatus(client, selector, attempts = 160) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const status = await evaluate(
      client,
      `(() => {
        const status = document.querySelector(${JSON.stringify(selector)});
        return {
          found: Boolean(status),
          tone: status?.getAttribute(${JSON.stringify(selector.replace(/[[\\]=]/g, "").split("-").slice(0, -1).join("-"))}) ?? null,
          text: status?.innerText ?? ""
        };
      })()`
    );

    if (status.found) {
      return status;
    }

    await new Promise((resolve) => setTimeout(resolve, 120));
  }

  return { found: false, text: "", tone: null };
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

  throw new Error("No Chrome or Edge executable was found for analytics testing.");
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
    providerFile,
    eventsFile,
    configFile,
    envFile,
    envExample,
    publicLayoutFile,
    enquiryFormFile,
    feedbackFormFile,
    optimizedMediaFile
  ] = await Promise.all([
    readFile(
      path.join(workspaceRoot, "components", "analytics", "AnalyticsProvider.tsx"),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "lib", "analytics", "events.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "lib", "analytics", "config.ts"), "utf8"),
    readFile(path.join(workspaceRoot, "lib", "env.ts"), "utf8"),
    readFile(path.join(workspaceRoot, ".env.example"), "utf8"),
    readFile(path.join(workspaceRoot, "app", "(public)", "layout.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "forms", "EnquiryForm.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "forms", "FeedbackForm.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "public", "OptimizedMedia.tsx"), "utf8")
  ]);

  const sourceAssertions = {
    providerInstalled:
      publicLayoutFile.includes("AnalyticsProvider") &&
      providerFile.includes("usePathname") &&
      providerFile.includes("useSearchParams"),
    nonBlockingScripts:
      providerFile.includes("analyticsScriptStrategy") &&
      providerFile.includes('"lazyOnload"') &&
      providerFile.includes("googletagmanager.com/gtag/js") &&
      providerFile.includes("connect.facebook.net"),
    eventCoverage:
      providerFile.includes("page_view") &&
      providerFile.includes("service_page_view") &&
      providerFile.includes("get_in_touch_click") &&
      providerFile.includes("form_start") &&
      providerFile.includes("phone_click") &&
      providerFile.includes("email_click") &&
      providerFile.includes("whatsapp_click") &&
      providerFile.includes("map_direction_click") &&
      providerFile.includes("portfolio_interaction") &&
      providerFile.includes("video_engagement"),
    conversionCoverage:
      enquiryFormFile.includes("whatsapp_click") &&
      feedbackFormFile.includes("feedback_submit_success") &&
      eventsFile.includes("generate_lead") &&
      eventsFile.includes("submit_review") &&
      eventsFile.includes("conversion"),
    privacyGuard:
      eventsFile.includes("allowedPayloadKeys") &&
      !eventsFile.includes("fullName") &&
      !eventsFile.includes("email:") &&
      !eventsFile.includes("phone:") &&
      !eventsFile.includes("message:"),
    envReady:
      configFile.includes("NEXT_PUBLIC_GA_MEASUREMENT_ID") &&
      envFile.includes("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION") &&
      envExample.includes("NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT"),
    videoMarker: optimizedMediaFile.includes('data-analytics-video="true"')
  };

  for (const [name, passed] of Object.entries(sourceAssertions)) {
    assert(passed, `Source assertion failed: ${name}`);
  }

  try {
    await waitForHttp(`${appOrigin}/`, 2);
  } catch {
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
        "3021"
      ],
      {
        NEXT_PUBLIC_ANALYTICS_DEBUG: "true",
        NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: "phase21-search-console-token",
        NEXT_PUBLIC_GA_MEASUREMENT_ID: "",
        NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID: "",
        NEXT_PUBLIC_META_PIXEL_ID: "",
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
        SUPABASE_SERVICE_ROLE_KEY: "",
        TURNSTILE_SECRET_KEY: ""
      }
    );
    await waitForHttp(`${appOrigin}/`);
  }

  const chromeProfilePath = path.join(
    workspaceRoot,
    ".next",
    "phase21-chrome-profile"
  );
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9238",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const client = await createClient(1440, 900, false);
  const observedEvents = [];
  await navigate(client, "/");
  const initial = await evaluate(
    client,
    `(() => ({
      eventNames: window.__exactaAnalyticsEvents?.map((event) => event.name) ?? [],
      googleVerification: document.querySelector('meta[name="google-site-verification"]')?.content ?? "",
      noExternalAnalyticsScripts: !Array.from(document.scripts)
        .some((script) => /googletagmanager|connect\\.facebook/.test(script.src))
    }))()`
  );
  await collectEvents(client, observedEvents);

  await evaluate(
    client,
    `document.querySelector('a[href="/get-in-touch"]')?.click()`
  );
  await waitForEvent(client, "get_in_touch_click");
  await waitForEvent(client, "page_view", "/get-in-touch");
  await collectEvents(client, observedEvents);

  await evaluate(
    client,
    `(() => {
      const values = {
        fullName: "Sensitive Person",
        businessName: "Sensitive Business",
        phone: "+91 90000 00000",
        email: "private@example.com",
        city: "Kolkata",
        serviceSlug: "web-development",
        budgetRange: "25000-50000",
        preferredCommunicationMethod: "email",
        expectedStartDate: "2026-08-15",
        projectDescription: "Private project description that must never be sent to analytics."
      };

      for (const [name, value] of Object.entries(values)) {
        const input = document.querySelector('[name="' + name + '"]');
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }

      const consent = document.querySelector('[name="consent"]');
      consent.checked = true;
      consent.dispatchEvent(new Event("change", { bubbles: true }));

      window.open = () => null;
      document.querySelector("[data-enquiry-submit]").click();
    })()`
  );
  await waitForEvent(client, "whatsapp_click");
  await collectEvents(client, observedEvents);

  await navigate(client, "/feedback");
  await collectEvents(client, observedEvents);
  await evaluate(
    client,
    `(() => {
      const values = {
        clientName: "Sensitive Reviewer",
        businessName: "Sensitive Review Business",
        email: "reviewer@example.com",
        phone: "+91 91111 11111",
        serviceSlug: "web-development",
        message: "Private review content that must never be sent to analytics."
      };

      for (const [name, value] of Object.entries(values)) {
        const input = document.querySelector('[name="' + name + '"]');
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }

      document.querySelectorAll("[data-feedback-rating-button]")[4]?.click();
      const consent = document.querySelector('[name="consentToPublish"]');
      consent.checked = true;
      consent.dispatchEvent(new Event("change", { bubbles: true }));
    })()`
  );
  await new Promise((resolve) => setTimeout(resolve, 180));
  await evaluate(
    client,
    `(() => {
      const honeypot = document.querySelector('[name="website"]');
      honeypot.value = "honeypot-success";
      document.querySelector("[data-feedback-submit]").click();
    })()`
  );
  const feedbackStatus = await waitForStatus(client, "[data-feedback-status]");
  await waitForEvent(client, "feedback_submit_success");
  await collectEvents(client, observedEvents);

  await navigate(client, "/services/meta-ads");
  await waitForEvent(client, "service_page_view");
  await collectEvents(client, observedEvents);

  await navigate(client, "/work");
  await collectEvents(client, observedEvents);
  await evaluate(
    client,
    `document.querySelector('[data-category-filter="meta-ads"]')?.click()`
  );
  await waitForEvent(client, "portfolio_interaction");
  await collectEvents(client, observedEvents);
  await evaluate(
    client,
    `document.querySelector('[data-project-card] a[href^="/case-studies"]')?.click()`
  );
  await waitForDocumentComplete(client);
  await new Promise((resolve) => setTimeout(resolve, 700));
  await collectEvents(client, observedEvents);

  await evaluate(
    client,
    `(() => {
      const testLinks = [
        ["tel:+919999999999", "Phone"],
        ["mailto:test@example.com", "Email"],
        ["https://wa.me/919999999999", "WhatsApp"],
        ["https://www.google.com/maps/place/Kolkata", "Map"]
      ];

      for (const [href, label] of testLinks) {
        const link = document.createElement("a");
        link.href = href;
        link.textContent = label;
        link.addEventListener("click", (event) => event.preventDefault());
        document.body.append(link);
        link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        link.remove();
      }

      const video = document.createElement("video");
      video.dataset.analyticsVideo = "true";
      video.setAttribute("aria-label", "Phase 21 video");
      document.body.append(video);
      video.dispatchEvent(new Event("play", { bubbles: true }));
      video.dispatchEvent(new Event("pause", { bubbles: true }));
      video.remove();
    })()`
  );
  await waitForEvent(client, "video_engagement");
  await collectEvents(client, observedEvents);

  const serializedEvents = JSON.stringify(observedEvents).toLowerCase();
  const finalState = {
    eventNames: observedEvents.map((event) => event.name),
    noSensitiveValues:
      !serializedEvents.includes("private@example.com") &&
      !serializedEvents.includes("reviewer@example.com") &&
      !serializedEvents.includes("90000") &&
      !serializedEvents.includes("sensitive person") &&
      !serializedEvents.includes("private project description") &&
      !serializedEvents.includes("private review content"),
    payloadKeys: Array.from(
      new Set(observedEvents.flatMap((event) => Object.keys(event.payload)))
    )
  };
  client.close();

  const requiredEvents = [
    "page_view",
    "get_in_touch_click",
    "form_start",
    "feedback_submit_success",
    "service_page_view",
    "portfolio_interaction",
    "phone_click",
    "email_click",
    "whatsapp_click",
    "map_direction_click",
    "video_engagement"
  ];

  const assertions = {
    debugPageView:
      initial.eventNames.includes("page_view") &&
      initial.googleVerification === "phase21-search-console-token" &&
      initial.noExternalAnalyticsScripts,
    requiredEventsTracked: requiredEvents.every((eventName) =>
      finalState.eventNames.includes(eventName)
    ),
    enquiryHandoffTracked: observedEvents.some(({ name, payload }) =>
      name === "whatsapp_click" && payload.form_type === "enquiry"
    ) && !finalState.eventNames.includes("enquiry_submit_success"),
    sensitiveDataExcluded:
      finalState.noSensitiveValues &&
      !finalState.payloadKeys.some((key) =>
        /email|phone|name|message|description|token|consent/i.test(key)
      )
  };

  for (const [name, passed] of Object.entries(assertions)) {
    assert(
      passed,
      `Analytics assertion failed: ${name}\n${JSON.stringify(
        {
          assertions,
          finalState,
          feedbackStatus,
          initial,
          sourceAssertions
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
        eventCount: finalState.eventNames.length,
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
