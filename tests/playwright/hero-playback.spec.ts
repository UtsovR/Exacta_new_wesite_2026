import { expect, test } from "@playwright/test";

test("the mobile hero buttons stay in place when the brand fonts arrive", async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 823 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const fonts = Promise.withResolvers<void>();
  await page.route("**/*.woff2", async route => {
    await fonts.promise;
    await route.continue();
  });
  const actions = page.locator(".home-hero__actions");
  const top = () => actions.evaluate(el => el.getBoundingClientRect().top);
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(actions).toBeVisible();
    const before = await top();
    fonts.resolve();
    await page.evaluate(() => document.fonts.ready);
    expect(Math.abs((await top()) - before)).toBeLessThan(2);
  } finally {
    fonts.resolve();
  }
});

test("the hero loads its video on sight and pauses offscreen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const mediaRequests: string[] = [];
  page.on("request", request => {
    if (request.url().endsWith("/hero1.mp4")) mediaRequests.push(request.url());
  });

  await page.goto("/");
  const video = page.locator(".home-hero-visual video");
  await expect(page.locator("[data-motion-root]")).toHaveAttribute("data-motion-loaded", "true");
  await expect(video).toHaveAttribute("poster", "/video_asset/hero1-poster.webp");
  await expect(video).not.toHaveAttribute("src");
  expect(mediaRequests).toHaveLength(0);

  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => video.evaluate(el => (el as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
  expect(mediaRequests.length).toBeGreaterThan(0);
  await page.locator(".home-services__grid").scrollIntoViewIfNeeded();
  await expect(video).toHaveJSProperty("paused", true);
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveJSProperty("paused", false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(video).not.toHaveAttribute("src");
  await expect(video).toHaveJSProperty("paused", true);
});

for (const preference of ["reduced motion", "data saver"] as const) {
  test(`the hero keeps its poster with ${preference} enabled`, async ({ page }) => {
    if (preference === "reduced motion") {
      await page.emulateMedia({ reducedMotion: "reduce" });
    } else {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "connection", {
          value: Object.assign(new EventTarget(), { saveData: true })
        });
      });
    }
    const mediaRequests: string[] = [];
    page.on("request", request => {
      if (request.url().endsWith("/hero1.mp4")) mediaRequests.push(request.url());
    });
    const poster = page.waitForResponse(response => response.url().endsWith("/hero1-poster.webp"));
    await page.goto("/");
    expect((await poster).ok()).toBe(true);
    const video = page.locator(".home-hero-visual video");
    await video.scrollIntoViewIfNeeded();
    await expect(page.locator("[data-motion-root]")).toHaveAttribute("data-motion-loaded", /true|false/);
    await expect(video).toHaveJSProperty("paused", true);
    await expect(video).not.toHaveAttribute("src");
    expect(mediaRequests).toHaveLength(0);
  });
}
