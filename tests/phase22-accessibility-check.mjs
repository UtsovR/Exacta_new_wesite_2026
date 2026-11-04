import { spawn, spawnSync } from "node:child_process";
import { access, mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const appOrigin = "http://127.0.0.1:3022";
const chromeDebugUrl = "http://127.0.0.1:9239";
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
      // The local service or browser debug endpoint may still be starting.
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

  throw new Error("No Chrome or Edge executable was found for accessibility testing.");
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
      function isHidden(element) {
        const closedDetails = element.closest("details:not([open])");

        return Boolean(
          (closedDetails && element.tagName !== "SUMMARY") ||
          element.closest("[aria-hidden='true'], [inert]") ||
            getComputedStyle(element).display === "none" ||
            getComputedStyle(element).visibility === "hidden" ||
            element.getClientRects().length === 0
        );
      }

      function labelTextFor(element) {
        if (!element.id) {
          return "";
        }

        return (
          document.querySelector('label[for="' + CSS.escape(element.id) + '"]')
            ?.innerText
            ?.trim() ??
          element.closest("label")?.innerText?.trim() ??
          ""
        );
      }

      function accessibleName(element) {
        const labelledBy = element.getAttribute("aria-labelledby");
        const labelledByText = labelledBy
          ? labelledBy
              .split(/\\s+/)
              .map((id) => document.getElementById(id)?.innerText?.trim() ?? "")
              .join(" ")
              .trim()
          : "";

        return (
          element.getAttribute("aria-label") ||
          labelledByText ||
          labelTextFor(element) ||
          element.innerText?.trim() ||
          element.getAttribute("title") ||
          ""
        );
      }

      function parseColor(value) {
        const parts = value.match(/[\\d.]+/g)?.map(Number);

        if (!parts || parts.length < 3) {
          return null;
        }

        return {
          a: parts.length >= 4 ? parts[3] : 1,
          b: parts[2],
          g: parts[1],
          r: parts[0]
        };
      }

      function blend(foreground, background) {
        const alpha = foreground.a;

        return {
          a: 1,
          b: foreground.b * alpha + background.b * (1 - alpha),
          g: foreground.g * alpha + background.g * (1 - alpha),
          r: foreground.r * alpha + background.r * (1 - alpha)
        };
      }

      function effectiveBackground(element) {
        let current = element;
        let background = { a: 1, b: 255, g: 255, r: 255 };

        while (current) {
          const color = parseColor(getComputedStyle(current).backgroundColor);

          if (color && color.a > 0) {
            background = color.a < 1 ? blend(color, background) : color;
            break;
          }

          current = current.parentElement;
        }

        return background;
      }

      function relativeLuminance(color) {
        const channels = [color.r, color.g, color.b].map((channel) => {
          const normalized = channel / 255;

          return normalized <= 0.03928
            ? normalized / 12.92
            : Math.pow((normalized + 0.055) / 1.055, 2.4);
        });

        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
      }

      function contrastRatio(foreground, background) {
        const foregroundLum = relativeLuminance(foreground);
        const backgroundLum = relativeLuminance(background);
        const light = Math.max(foregroundLum, backgroundLum);
        const dark = Math.min(foregroundLum, backgroundLum);

        return (light + 0.05) / (dark + 0.05);
      }

      const main = document.querySelector("main");
      const headings = Array.from(
        document.querySelectorAll("main h1, main h2, main h3, main h4, main h5, main h6")
      ).map((heading) => Number(heading.tagName.slice(1)));
      const noSkippedHeadingLevels = headings.every((level, index) => {
        if (index === 0) {
          return level === 1;
        }

        return level <= headings[index - 1] + 1;
      });

      const visibleInteractive = Array.from(
        document.querySelectorAll(
          "a[href], button, summary, input:not([type='hidden']), select, textarea"
        )
      ).filter((element) => !isHidden(element));
      const unnamedInteractive = visibleInteractive
        .filter((element) => !accessibleName(element))
        .map((element) => element.outerHTML.slice(0, 120));

      const missingAltImages = Array.from(document.querySelectorAll("img"))
        .filter((image) => !isHidden(image) && image.getAttribute("alt") === null)
        .map((image) => image.currentSrc || image.src);
      const unlabeledVideos = Array.from(document.querySelectorAll("video"))
        .filter((video) => !isHidden(video) && !accessibleName(video))
        .map((video) => video.currentSrc || video.src);

      const contrastTargets = Array.from(
        document.querySelectorAll(
          ".public-nav__link, .public-nav__dropdown-link, .ui-button, .ui-action-link, .ui-field-control, .ui-form-field__label, .ui-form-field__hint, .public-footer__nav a, .public-footer__legal a, .section-heading__description"
        )
      ).filter((element) => !isHidden(element) && element.innerText.trim().length > 0);
      const contrastFailures = contrastTargets
        .map((element) => {
          const style = getComputedStyle(element);
          const foreground = parseColor(style.color);
          const background = effectiveBackground(element);
          const ratio = foreground ? contrastRatio(foreground, background) : 21;

          return {
            className: element.className,
            ratio: Number(ratio.toFixed(2)),
            text: element.innerText.trim().slice(0, 80)
          };
        })
        .filter((item) => item.ratio < 4.5);

      return {
        formFieldsLinked:
          Array.from(document.querySelectorAll("input:not([type='hidden']), select, textarea"))
            .filter((element) => !isHidden(element))
            .every((element) => Boolean(accessibleName(element))),
        h1Count: document.querySelectorAll("main h1").length,
        hasMain: Boolean(main),
        missingAltImages,
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        noSkippedHeadingLevels,
        unnamedInteractive,
        unlabeledVideos,
        contrastFailures
      };
    })()`
  );
}

let devServer = null;
let chrome = null;

try {
  const [
    mobileNavigation,
    serviceMarquee,
    starRatingInput,
    enquiryForm,
    feedbackForm,
    logoLoader,
    backToTop,
    dialog,
    tableShell,
    tabs,
    optimizedMedia,
    enquiriesTable,
    feedbackTable,
    dashboardRecent,
    baseStyles,
    componentStyles,
    shellStyles,
    portfolioStyles,
    processStyles
  ] = await Promise.all([
    readFile(path.join(workspaceRoot, "components", "public", "MobileNavigation.tsx"), "utf8"),
    readFile(
      path.join(workspaceRoot, "components", "public", "home", "ServiceMarquee.tsx"),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "components", "forms", "StarRatingInput.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "forms", "EnquiryForm.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "forms", "FeedbackForm.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "public", "LogoLoader.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "public", "BackToTop.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "ui", "Dialog.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "ui", "TableShell.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "ui", "Tabs.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "public", "OptimizedMedia.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "admin", "EnquiriesTable.tsx"), "utf8"),
    readFile(path.join(workspaceRoot, "components", "admin", "FeedbackTable.tsx"), "utf8"),
    readFile(
      path.join(workspaceRoot, "components", "admin", "DashboardRecentSubmissions.tsx"),
      "utf8"
    ),
    readFile(path.join(workspaceRoot, "styles", "base.css"), "utf8"),
    readFile(path.join(workspaceRoot, "styles", "components.css"), "utf8"),
    readFile(path.join(workspaceRoot, "styles", "public-shell.css"), "utf8"),
    readFile(path.join(workspaceRoot, "styles", "portfolio.css"), "utf8"),
    readFile(path.join(workspaceRoot, "styles", "internal-pages.css"), "utf8")
  ]);

  const sourceAssertions = {
    adminTablesHaveCaptions:
      tableShell.includes("<caption>") &&
      enquiriesTable.includes('caption="Submitted enquiries"') &&
      feedbackTable.includes('caption="Submitted feedback"') &&
      dashboardRecent.includes('caption="Recent admin submissions"') &&
      enquiriesTable.includes('scope="col"') &&
      feedbackTable.includes('scope="col"'),
    dialogIsNamed:
      dialog.includes("<dialog") &&
      dialog.includes("aria-labelledby") &&
      dialog.includes("aria-describedby"),
    focusStates:
      baseStyles.includes(":focus-visible") &&
      componentStyles.includes(".ui-field-control:focus-visible") &&
      componentStyles.includes(".ui-checkbox input:focus-visible"),
    formsExposeRequiredAndErrors:
      enquiryForm.includes("required") &&
      feedbackForm.includes("required") &&
      enquiryForm.includes('"aria-describedby": descriptions || undefined') &&
      feedbackForm.includes('"aria-describedby": descriptions || undefined') &&
      enquiryForm.includes('"aria-invalid": Boolean(error)') &&
      feedbackForm.includes('"aria-invalid": Boolean(error)'),
    iconButtonsAreNamed:
      mobileNavigation.includes('label="Open navigation menu"') &&
      mobileNavigation.includes('label="Close navigation menu"'),
    mediaRequiresTextAlternatives:
      optimizedMedia.includes("alt: string") &&
      optimizedMedia.includes("ariaLabel: string") &&
      optimizedMedia.includes("aria-label={ariaLabel}"),
    mobileMenuFocusManagement:
      mobileNavigation.includes("toggleButtonRef") &&
      mobileNavigation.includes("closeButtonRef") &&
      mobileNavigation.includes("inert={!isOpen}") &&
      mobileNavigation.includes("handlePanelKeyDown") &&
      mobileNavigation.includes("aria-modal={isOpen}"),
    noHoverOnlyCoreContent:
      shellStyles.includes(".public-nav__dropdown[open]") &&
      portfolioStyles.includes(":focus-within") &&
      processStyles.includes(":focus-visible"),
    reducedMotionSupport:
      baseStyles.includes("@media (prefers-reduced-motion: reduce)") &&
      shellStyles.includes("@media (prefers-reduced-motion: reduce)") &&
      backToTop.includes("prefers-reduced-motion: reduce"),
    serviceRailDuplicatesHidden:
      serviceMarquee.includes("data-marquee-duplicate") &&
      serviceMarquee.includes("aria-hidden") &&
      serviceMarquee.includes("tabIndex={isDuplicate ? -1 : undefined}"),
    starRatingKeyboard:
      starRatingInput.includes('role="radiogroup"') &&
      starRatingInput.includes("aria-required={required}") &&
      starRatingInput.includes("requestAnimationFrame") &&
      starRatingInput.includes("tabIndex="),
    statusAnnouncement:
      logoLoader.includes('role="status"') &&
      logoLoader.includes('aria-live="polite"'),
    tabsAreKeyboardAccessible:
      tabs.includes('role="tablist"') &&
      tabs.includes('role="tab"') &&
      tabs.includes("ArrowRight") &&
      tabs.includes("Home") &&
      tabs.includes("End"),
    touchTargets:
      componentStyles.includes("min-height: 2.75rem") &&
      componentStyles.includes("block-size: 2.75rem") &&
      shellStyles.includes("min-height: 3.5rem")
  };

  for (const [name, passed] of Object.entries(sourceAssertions)) {
    assert(passed, `Source accessibility assertion failed: ${name}`);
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
      "3022"
    ]);
    await waitForHttp(`${appOrigin}/`);
  }

  const chromeProfilePath = path.join(
    workspaceRoot,
    ".next",
    "phase22-chrome-profile"
  );
  await mkdir(chromeProfilePath, { recursive: true });
  chrome = startProcess(await findChromeExecutable(), [
    "--headless=new",
    "--remote-debugging-port=9239",
    `--user-data-dir=${chromeProfilePath}`,
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1440,900",
    "about:blank"
  ]);

  await waitForHttp(`${chromeDebugUrl}/json/version`);

  const desktopClient = await createClient(1440, 900, false);
  const routeAudits = {};
  for (const route of ["/", "/services", "/get-in-touch", "/feedback", "/admin/login"]) {
    routeAudits[route] = await auditRoute(desktopClient, route);
  }

  await navigate(desktopClient, "/get-in-touch");
  const enquiryValidation = await evaluate(
    desktopClient,
    `(async () => {
      document.querySelector("[data-enquiry-submit]").click();
      await new Promise((resolve) => setTimeout(resolve, 250));
      const requiredNames = [
        "fullName",
        "phone",
        "email",
        "serviceSlug",
        "projectDescription",
        "consent"
      ];

      return {
        describedByIncludesHintAndError:
          document.querySelector('[name="projectDescription"]')
            ?.getAttribute("aria-describedby")
            ?.split(/\\s+/)
            .includes("projectDescription-hint") &&
          document.querySelector('[name="projectDescription"]')
            ?.getAttribute("aria-describedby")
            ?.split(/\\s+/)
            .includes("projectDescription-error"),
        errorsLinked: requiredNames.every((name) => {
          const element = document.querySelector('[name="' + name + '"]');
          const errorId = element?.getAttribute("aria-describedby")?.split(/\\s+/).find((id) => id.endsWith("-error"));

          return element?.getAttribute("aria-invalid") === "true" &&
            Boolean(errorId) &&
            Boolean(document.getElementById(errorId));
        }),
        focusedName: document.activeElement?.getAttribute("name"),
        messages: Array.from(document.querySelectorAll(".ui-validation-message")).map((item) => item.innerText),
        requiredAttributes: requiredNames.every((name) => document.querySelector('[name="' + name + '"]')?.required === true)
      };
    })()`
  );

  await navigate(desktopClient, "/feedback");
  const feedbackValidation = await evaluate(
    desktopClient,
    `(async () => {
      document.querySelector("[data-feedback-submit]").click();
      await new Promise((resolve) => setTimeout(resolve, 250));
      const requiredNames = ["clientName", "serviceSlug", "message", "consentToPublish"];
      const firstRating = document.querySelector("[data-feedback-rating-button]");
      firstRating.focus();
      firstRating.dispatchEvent(new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key: "End"
      }));
      await new Promise((resolve) => setTimeout(resolve, 80));

      return {
        emailHintLinked: document.querySelector('[name="email"]')?.getAttribute("aria-describedby")?.includes("email-hint"),
        errorsLinked: requiredNames.every((name) => {
          const element = document.querySelector('[name="' + name + '"]');
          const errorId = element?.getAttribute("aria-describedby")?.split(/\\s+/).find((id) => id.endsWith("-error"));

          return element?.getAttribute("aria-invalid") === "true" &&
            Boolean(errorId) &&
            Boolean(document.getElementById(errorId));
        }),
        ratingKeyboardFocus: document.activeElement?.id === "rating-option-5",
        ratingRequired: document.querySelector("[role='radiogroup']")?.getAttribute("aria-required") === "true",
        ratingSelected:
          document.querySelector('[name="rating"]')?.value === "5" &&
          document.querySelector("#rating-option-5")?.getAttribute("aria-checked") === "true",
        requiredAttributes: requiredNames.every((name) => document.querySelector('[name="' + name + '"]')?.required === true)
      };
    })()`
  );
  desktopClient.close();

  const mobileClient = await createClient(390, 844, true);
  await navigate(mobileClient, "/");
  const mobileNavigationAudit = await evaluate(
    mobileClient,
    `(async () => {
      const toggle = document.querySelector(".mobile-nav__toggle");
      const panel = document.querySelector(".mobile-nav__panel");
      const closedBefore = {
        ariaHidden: panel.getAttribute("aria-hidden") === "true",
        inert: panel.inert === true
      };

      toggle.focus();
      toggle.click();
      await new Promise((resolve) => setTimeout(resolve, 150));

      const opened = {
        openState:
          toggle.getAttribute("aria-expanded") === "true" &&
          panel.classList.contains("is-open"),
        panelOpenAccessible:
          panel.getAttribute("aria-hidden") === "false" &&
          panel.inert === false &&
          panel.getAttribute("role") === "dialog" &&
          panel.getAttribute("aria-modal") === "true"
      };
      const focusable = Array.from(
        panel.querySelectorAll(
          "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
        )
      ).filter((element) => element.getClientRects().length > 0);
      const firstFocusable = focusable[0];
      const lastFocusable = focusable.at(-1);
      lastFocusable?.focus();
      panel.dispatchEvent(new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key: "Tab"
      }));
      await new Promise((resolve) => setTimeout(resolve, 40));
      const loopedToFirst = document.activeElement === firstFocusable;

      document.dispatchEvent(new KeyboardEvent("keydown", {
        bubbles: true,
        key: "Escape"
      }));
      await new Promise((resolve) => setTimeout(resolve, 150));

      const touchTargets = Array.from(
        document.querySelectorAll(
          ".ui-button, .ui-action-link, .ui-icon-button, .public-nav__link, .mobile-nav__link, .mobile-nav__service, [data-feedback-rating-button], .ui-checkbox"
        )
      )
        .filter((element) => {
          const style = getComputedStyle(element);

          return (
            element.getClientRects().length > 0 &&
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            !element.closest("[aria-hidden='true'], [inert]")
          );
        })
        .map((element) => {
          const rect = element.getBoundingClientRect();

          return {
            className: element.className,
            height: Math.round(rect.height),
            width: Math.round(rect.width)
          };
        });

      return {
        closedBefore,
        closedByEscape: toggle.getAttribute("aria-expanded") === "false",
        closeFocusedOnOpen: document.querySelector(".mobile-nav__close") === document.activeElement || loopedToFirst,
        focusReturnedToToggle: document.activeElement === toggle,
        loopedToFirst,
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        openState: opened.openState,
        panelOpenAccessible: opened.panelOpenAccessible,
        touchTargetsStable:
          touchTargets.length > 0 &&
          touchTargets.every((target) => target.height >= 40 && target.width >= 40),
        touchTargets
      };
    })()`
  );
  mobileClient.close();

  const reducedMotionClient = await createClient(390, 844, true, true);
  await navigate(reducedMotionClient, "/");
  const reducedMotionAudit = await evaluate(
    reducedMotionClient,
    `(() => {
      const backToTop = document.querySelector(".back-to-top");
      window.scrollTo({ top: 900, behavior: "instant" });
      backToTop?.click();

      const track = document.querySelector(".home-service-rail__track");
      const loader = document.querySelector(".logo-loader");

      return {
        htmlScrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
        loaderReduced:
          !loader || Number.parseFloat(getComputedStyle(loader).animationDuration) <= 0.01,
        railReduced:
          !track ||
          getComputedStyle(track).animationName === "none" ||
          Number.parseFloat(getComputedStyle(track).animationDuration) <= 0.01
      };
    })()`
  );
  reducedMotionClient.close();

  const routeAssertions = Object.fromEntries(
    Object.entries(routeAudits).map(([route, audit]) => [
      route,
      audit.hasMain &&
        audit.h1Count === 1 &&
        audit.noSkippedHeadingLevels &&
        audit.noHorizontalOverflow &&
        audit.unnamedInteractive.length === 0 &&
        audit.missingAltImages.length === 0 &&
        audit.unlabeledVideos.length === 0 &&
        audit.formFieldsLinked &&
        audit.contrastFailures.length === 0
    ])
  );

  const assertions = {
    routeAudits: Object.values(routeAssertions).every(Boolean),
    enquiryFormAccessibility:
      enquiryValidation.requiredAttributes &&
      enquiryValidation.errorsLinked &&
      enquiryValidation.describedByIncludesHintAndError &&
      enquiryValidation.focusedName === "fullName" &&
      enquiryValidation.messages.length >= 4,
    feedbackFormAccessibility:
      feedbackValidation.requiredAttributes &&
      feedbackValidation.errorsLinked &&
      feedbackValidation.emailHintLinked &&
      feedbackValidation.ratingRequired &&
      feedbackValidation.ratingKeyboardFocus &&
      feedbackValidation.ratingSelected,
    mobileKeyboardAndTouch:
      mobileNavigationAudit.closedBefore.ariaHidden &&
      mobileNavigationAudit.closedBefore.inert &&
      mobileNavigationAudit.panelOpenAccessible &&
      mobileNavigationAudit.loopedToFirst &&
      mobileNavigationAudit.closedByEscape &&
      mobileNavigationAudit.focusReturnedToToggle &&
      mobileNavigationAudit.noHorizontalOverflow &&
      mobileNavigationAudit.touchTargetsStable,
    reducedMotion:
      reducedMotionAudit.htmlScrollBehavior === "auto" &&
      reducedMotionAudit.loaderReduced &&
      reducedMotionAudit.railReduced
  };

  console.log(
    JSON.stringify(
      {
        assertions,
        enquiryValidation,
        feedbackValidation,
        mobileNavigationAudit,
        reducedMotionAudit,
        routeAssertions,
        routeAudits,
        sourceAssertions
      },
      null,
      2
    )
  );

  for (const [name, passed] of Object.entries(assertions)) {
    assert(passed, `Phase 22 accessibility check failed: ${name}`);
  }
} finally {
  killTree(chrome);
  killTree(devServer);
}
