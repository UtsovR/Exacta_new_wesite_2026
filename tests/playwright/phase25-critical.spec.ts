import { expect, test, type Page } from "@playwright/test";

const publicRoutes = [
  "/",
  "/about",
  "/services",
  "/work",
  "/process",
  "/team",
  "/feedback",
  "/contact",
  "/get-in-touch",
  "/privacy-policy",
  "/terms-and-conditions"
];

const serviceRoutes = [
  "/services/social-media-marketing",
  "/services/google-business-profile",
  "/services/local-ranking",
  "/services/google-ads",
  "/services/meta-ads",
  "/services/graphic-design",
  "/services/videography",
  "/services/web-development"
];

const protectedAdminRoutes = [
  "/admin/dashboard",
  "/admin/enquiries",
  "/admin/feedback",
  "/admin/content",
  "/admin/settings",
  "/admin/portfolio"
];

function watchConsole(page: Page) {
  const errors: string[] = [];

  const isBenignConsoleError = (text: string) =>
    /_rsc=.*due to access control checks/i.test(text);

  page.on("pageerror", (error) => {
    if (!isBenignConsoleError(error.message)) {
      errors.push(error.message);
    }
  });

  page.on("console", (message) => {
    if (message.type() === "error") {
      const text = message.text();

      if (!isBenignConsoleError(text)) {
        errors.push(text);
      }
    }
  });

  return errors;
}

async function expectNoHorizontalOverflow(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    )
    .toBe(true);
}

async function expectPageReady(page: Page, route: string) {
  const response = await page.goto(route);

  expect(response?.status(), `${route} should return a successful status`).toBeLessThan(400);
  await expect(page.locator("main h1")).toHaveCount(1);
  await expect(page.locator("main h1")).not.toBeEmpty();
  await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => undefined);
  await expectNoHorizontalOverflow(page);
}

test.describe("Phase 25 release candidate", () => {
  test("public routes, logo home link and contact navigation are stable", async ({
    context
  }) => {
    for (const route of publicRoutes) {
      const page = await context.newPage();
      const consoleErrors = watchConsole(page);

      await expectPageReady(page, route);
      expect(consoleErrors, `${route} should not emit critical errors`).toEqual([]);
      await page.close();
    }

    const page = await context.newPage();
    const consoleErrors = watchConsole(page);

    await page.goto("/services");
    await page.getByLabel("Exacta Web Solution home").first().click();
    await expect(page).toHaveURL("/");

    await page.goto("/contact");
    await page.getByRole("link", { name: "Open Get in Touch Form" }).click();
    await expect(page).toHaveURL(/\/get-in-touch$/);

    await page.goto("/");
    await expect(page.getByRole("link", { name: "Privacy Policy" })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Terms and Conditions" })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Facebook" })).toHaveAttribute(
      "href",
      /^https:\/\//
    );

    expect(consoleErrors).toEqual([]);
    await page.close();
  });

  test("service pages and portfolio filters load approved content", async ({
    page
  }) => {
    const consoleErrors = watchConsole(page);

    for (const route of serviceRoutes) {
      await expectPageReady(page, route);
    }

    await page.goto("/work");
    await expect(page.locator("[data-phase='portfolio-filter']")).toBeVisible();
    const initialCount = await page.locator(".portfolio-grid a").count();
    expect(initialCount).toBeGreaterThan(0);

    await page.locator("[data-category-filter='website-development']").click();
    await expect(page.locator(".portfolio-explorer__count")).toContainText(
      /Showing \d+ approved project/
    );
    const filteredCount = await page.locator(".portfolio-grid a").count();
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThanOrEqual(initialCount);

    await page.locator(".portfolio-grid a").first().click();
    await expect(page).toHaveURL(/\/case-studies\//);
    await expect(page.locator("[data-case-section='hero']")).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("enquiry form handles invalid and valid-shaped submissions safely", async ({
    page
  }) => {
    const consoleErrors = watchConsole(page);

    await page.goto("/get-in-touch?utm_source=phase25&utm_medium=e2e");
    await expect(page.locator("[data-enquiry-form]")).toBeVisible();

    await page.locator("[data-enquiry-submit]").click();
    await expect(
      page.locator(".ui-validation-message", { hasText: "Full name" })
    ).toBeVisible();
    await expect(
      page.locator(".ui-validation-message", { hasText: "Consent" })
    ).toBeVisible();

    await page.getByLabel("Full name").fill("Phase 25 Enquiry Tester");
    await page.getByLabel("Phone number").fill("+91 98765 43210");
    await page.getByLabel("Email address").fill("phase25-enquiry@example.com");
    await page.getByLabel("Required service").selectOption("web-development");
    await page
      .getByLabel("Project description")
      .fill(
        "This Phase 25 browser test uses valid-shaped data and expects a safe local outcome."
      );
    await page.locator('input[name="consent"]').setChecked(true, {
      force: true
    });
    await page.locator("[data-enquiry-submit]").click();

    const status = page.locator("[data-enquiry-status]");
    await expect(status).toBeVisible();
    await expect(status).toContainText(
      /received|pending Supabase credentials|submitted very recently/i
    );

    expect(consoleErrors).toEqual([]);
  });

  test("feedback form handles invalid rating and valid-shaped submissions safely", async ({
    page
  }) => {
    const consoleErrors = watchConsole(page);

    await page.goto("/feedback?source=phase25");
    await expect(page.locator("[data-feedback-form]")).toBeVisible();

    await page.locator("[data-feedback-submit]").click();
    await expect(
      page.locator(".ui-validation-message", { hasText: "Client name" })
    ).toBeVisible();
    await expect(
      page.locator(".ui-validation-message", { hasText: "Select a rating" })
    ).toBeVisible();
    await expect(
      page.locator(".ui-validation-message", { hasText: "Consent" })
    ).toBeVisible();

    await page.getByLabel("Client name").fill("Phase 25 Feedback Tester");
    await page.getByLabel("Email address").fill("phase25-feedback@example.com");
    await page.getByLabel("Service used").selectOption("web-development");
    await page.getByRole("radio", { name: "5 stars" }).click();
    await page
      .getByLabel("Feedback message")
      .fill(
        "This Phase 25 browser test uses valid-shaped feedback and expects a safe local outcome."
      );
    await page.locator('input[name="consentToPublish"]').setChecked(true, {
      force: true
    });
    await page.locator("[data-feedback-submit]").click();

    const status = page.locator("[data-feedback-status]");
    await expect(status).toBeVisible();
    await expect(status).toContainText(
      /received|pending Supabase credentials|pending Supabase database setup|submitted very recently|too many feedback attempts/i
    );

    expect(consoleErrors).toEqual([]);
  });

  test("admin login and protected routes reject logged-out access", async ({
    page,
    request
  }) => {
    const consoleErrors = watchConsole(page);

    await page.goto("/admin/login");
    await expect(
      page.getByRole("heading", { name: "Welcome back" })
    ).toBeVisible();

    for (const route of protectedAdminRoutes) {
      const response = await request.get(route, { maxRedirects: 0 });
      expect(response.status(), `${route} should redirect`).toBe(307);
      expect(response.headers().location).toContain("/admin/login");
      expect(response.headers().location).toContain("next=");
    }

    await page.context().addCookies([
      {
        name: "exacta_admin_session",
        value: "fake-token",
        domain: "127.0.0.1",
        path: "/"
      }
    ]);
    await page.goto("/admin/settings");
    await expect(page.locator("[data-admin-settings-form]")).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
  });

  test("admin login validates credentials and password visibility", async ({ page }) => {
    const consoleErrors = watchConsole(page);

    await page.goto("/admin/login");
    const email = page.getByLabel("Email address");
    const password = page.locator("#admin-password");
    const passwordToggle = page.getByRole("button", { name: "Show password" });

    await expect(email).toBeVisible();
    await expect(password).toHaveAttribute("type", "password");
    await passwordToggle.click();
    await expect(password).toHaveAttribute("type", "text");
    await email.fill("unknown-admin-test@example.invalid");
    await password.fill("Incorrect-password-123!");
    await page.getByRole("button", { name: "Sign in securely" }).click();
    await expect(page.locator(".admin-login-error")).toContainText(
      "The email or password is incorrect."
    );

    expect(consoleErrors).toEqual([]);
  });

  test("authorised admin session persists and logs out", async ({ page }) => {
    const email = process.env.ADMIN_TEST_EMAIL;
    const password = process.env.ADMIN_TEST_PASSWORD;
    test.skip(!email || !password, "Credentialed admin test variables are required.");

    const consoleErrors = watchConsole(page);
    const missingResponses: string[] = [];
    page.on("response", (response) => {
      if (response.status() === 404) missingResponses.push(response.url());
    });
    await page.goto("/admin/login");
    await page.getByLabel("Email address").fill(email!);
    await page.locator("#admin-password").fill(password!);
    await page.getByRole("button", { name: "Sign in securely" }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard$/);
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(/\/admin\/dashboard$/);
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();

    await page.goto("/admin/login");
    await expect(page).toHaveURL(/\/admin\/dashboard$/);

    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fdashboard$/);

    expect(missingResponses).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("admin login is usable without mobile overflow", async ({ page }, testInfo) => {
    test.skip(
      !testInfo.project.name.includes("mobile"),
      "Covered by mobile browser projects."
    );

    await page.goto("/admin/login");
    await expect(page.getByLabel("Email address")).toBeVisible();
    await expect(page.locator("#admin-password")).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);
  });

  test("mobile navigation works without overflow", async ({ page }, testInfo) => {
    test.skip(
      !testInfo.project.name.includes("mobile"),
      "Covered by the Mobile Chrome and Mobile Safari projects."
    );
    const consoleErrors = watchConsole(page);

    await page.goto("/");
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await expect(
      page.getByRole("dialog", { name: "Mobile navigation menu" })
    ).toBeVisible();
    await page
      .getByRole("dialog", { name: "Mobile navigation menu" })
      .getByRole("link", { name: "Our Process" })
      .click();
    await expect(page).toHaveURL("/process");
    await expectNoHorizontalOverflow(page);

    expect(consoleErrors).toEqual([]);
  });
});
