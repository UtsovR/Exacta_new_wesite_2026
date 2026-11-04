import { spawn, spawnSync } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3000";
const chromeDebugUrl = "http://127.0.0.1:9229";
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

async function waitForStatus(client, expectedText = "") {
  let latest = {
    found: false,
    text: "",
    tone: null
  };

  for (let attempt = 0; attempt < 150; attempt += 1) {
    try {
      latest = await evaluate(
        client,
        `(() => {
          const status = document.querySelector("[data-enquiry-status]");
          return {
            found: Boolean(status),
            tone: status?.getAttribute("data-enquiry-status") ?? null,
            text: status?.innerText ?? ""
          };
        })()`
      );

      if (
        latest.found &&
        (!expectedText || latest.text.includes(expectedText))
      ) {
        return latest;
      }
    } catch {
      // The form action may briefly replace the execution context.
    }

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  return latest;
}

async function fillValidForm(client, suffix = "A") {
  await evaluate(
    client,
    `(() => {
      const values = {
        fullName: "Phase Twelve Tester ${suffix}",
        businessName: "Exacta Test Business",
        phone: "+91 98765 43210",
        email: "phase12-${suffix.toLowerCase()}@example.com",
        city: "Kolkata",
        serviceSlug: "web-development",
        budgetRange: "25000-50000",
        preferredCommunicationMethod: "email",
        expectedStartDate: "2026-08-15",
        projectDescription: "This is a valid enquiry message for the Phase 12 browser validation flow."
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
    })()`
  );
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

  throw new Error("No Chrome or Edge executable was found for Phase 12 testing.");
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
    await waitForHttp(`${appOrigin}/get-in-touch`, 2);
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
    await waitForHttp(`${appOrigin}/get-in-touch`);
  }

  const chromeProfilePath = path.join(workspaceRoot, ".next", "phase12-chrome-profile");
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9229",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const desktopClient = await createClient(1440, 900, false);
  await navigate(
    desktopClient,
    "/get-in-touch?utm_source=test-suite&utm_medium=browser&utm_campaign=phase12"
  );
  const initial = await evaluate(
    desktopClient,
    `(() => ({
      h1Count: document.querySelectorAll("main h1").length,
      hasForm: Boolean(document.querySelector("[data-enquiry-form]")),
      requiredFields: ["fullName", "phone", "email", "serviceSlug", "projectDescription", "consent"].every((name) => Boolean(document.querySelector('[name="' + name + '"]'))),
      optionalFields: ["businessName", "city", "budgetRange", "preferredCommunicationMethod", "expectedStartDate"].every((name) => Boolean(document.querySelector('[name="' + name + '"]'))),
      hiddenFields: ["sourcePage", "utmSource", "utmMedium", "utmCampaign", "website", "turnstileToken"].every((name) => Boolean(document.querySelector('[name="' + name + '"]'))),
      sourcePage: document.querySelector('[name="sourcePage"]')?.value,
      utmSource: document.querySelector('[name="utmSource"]')?.value,
      securityNote: document.body.innerText.includes("Cloudflare Turnstile will activate"),
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth
    }))()`
  );

  await evaluate(
    desktopClient,
    `document.querySelector("[data-enquiry-submit]").click()`
  );
  await new Promise((resolve) => setTimeout(resolve, 250));
  const requiredValidation = await evaluate(
    desktopClient,
    `(() => ({
      messages: Array.from(document.querySelectorAll(".ui-validation-message")).map((item) => item.innerText),
      focusedName: document.activeElement?.getAttribute("name"),
      noServerStatus: !document.querySelector("[data-enquiry-status]")
    }))()`
  );

  await evaluate(
    desktopClient,
    `(() => {
      const email = document.querySelector('[name="email"]');
      const phone = document.querySelector('[name="phone"]');
      const description = document.querySelector('[name="projectDescription"]');
      email.value = "not-an-email";
      phone.value = "abc";
      description.value = "Too short";
      email.dispatchEvent(new Event("input", { bubbles: true }));
      phone.dispatchEvent(new Event("input", { bubbles: true }));
      description.dispatchEvent(new Event("input", { bubbles: true }));
      document.querySelector("[data-enquiry-submit]").click();
    })()`
  );
  await new Promise((resolve) => setTimeout(resolve, 250));
  const invalidValidation = await evaluate(
    desktopClient,
    `(() => ({
      body: document.body.innerText,
      invalidEmail: Boolean(document.querySelector('[name="email"][aria-invalid="true"]')),
      invalidPhone: Boolean(document.querySelector('[name="phone"][aria-invalid="true"]'))
    }))()`
  );

  await navigate(desktopClient, "/get-in-touch");
  await fillValidForm(desktopClient, "A");
  await evaluate(
    desktopClient,
    `document.querySelector("[data-enquiry-submit]").click()`
  );
  const configFailure = await waitForStatus(desktopClient);

  await fillValidForm(desktopClient, "A");
  await evaluate(
    desktopClient,
    `document.querySelector("[data-enquiry-submit]").click()`
  );
  const duplicateFailure = await waitForStatus(
    desktopClient,
    "submitted very recently"
  );

  await navigate(desktopClient, "/get-in-touch");
  await fillValidForm(desktopClient, "B");
  await evaluate(
    desktopClient,
    `(() => {
      document.querySelector('[name="website"]').value = "bot-filled-field";
      document.querySelector("[data-enquiry-submit]").click();
    })()`
  );
  const honeypot = await waitForStatus(desktopClient, "received");
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  await navigate(mobileClient, "/get-in-touch");
  const mobile = await evaluate(
    mobileClient,
    `(() => ({
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      h1Visible: document.querySelector("h1").getBoundingClientRect().top < window.innerHeight,
      hasForm: Boolean(document.querySelector("[data-enquiry-form]")),
      submitWidth: Math.round(document.querySelector("[data-enquiry-submit]").getBoundingClientRect().width),
      viewportWidth: window.innerWidth
    }))()`
  );
  mobileClient.close();

  const assertions = {
    formRenders:
      initial.h1Count === 1 &&
      initial.hasForm &&
      initial.requiredFields &&
      initial.optionalFields &&
      initial.hiddenFields &&
      initial.securityNote,
    sourceCapture:
      initial.sourcePage.includes("utm_source=test-suite") &&
      initial.utmSource === "test-suite",
    clientRequiredValidation:
      requiredValidation.noServerStatus &&
      requiredValidation.messages.some((message) => message.includes("Full name")) &&
      requiredValidation.messages.some((message) => message.includes("Consent")),
    clientInvalidValidation:
      invalidValidation.invalidEmail &&
      invalidValidation.invalidPhone &&
      invalidValidation.body.includes("Enter a valid email address"),
    safeConfigurationFailure:
      configFailure.found &&
      configFailure.tone === "error" &&
      (configFailure.text.includes("pending Supabase credentials") ||
        configFailure.text.includes("submitted very recently")),
    duplicateProtection:
      duplicateFailure.found &&
      duplicateFailure.tone === "error" &&
      duplicateFailure.text.includes("submitted very recently"),
    honeypotSafeSuccess:
      honeypot.found &&
      honeypot.tone === "success" &&
      honeypot.text.includes("received"),
    responsive:
      initial.noOverflow &&
      mobile.noOverflow &&
      mobile.h1Visible &&
      mobile.hasForm &&
      mobile.submitWidth <= mobile.viewportWidth
  };

  console.log(
    JSON.stringify(
      {
        initial,
        requiredValidation,
        invalidValidation,
        configFailure,
        duplicateFailure,
        honeypot,
        mobile,
        assertions
      },
      null,
      2
    )
  );

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 12 enquiry check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
