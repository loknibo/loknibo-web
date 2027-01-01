import { expect, test } from "@playwright/test";

const scrolledHeaderPattern = /\bborder-border\b/;

// Headless Chromium hides scrollbars. Show a classic, space-taking one, as
// desktop browsers do, so locking scroll on menu open would visibly shift the
// layout if its gutter were not kept.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

test("keeps the mobile menu full height and the page width stable after scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  const openMenu = page.getByRole("button", { name: "Open navigation menu" });
  await expect(openMenu).toBeEnabled();
  await page.mouse.wheel(0, 600);
  await expect(page.getByRole("banner")).toHaveClass(scrolledHeaderPattern);

  const bannerBefore = await page.getByRole("banner").boundingBox();
  const triggerBefore = await openMenu.boundingBox();
  expect(bannerBefore?.width).toBeLessThan(390);
  await openMenu.click();

  const panel = page.locator("#mobile-navigation-panel");
  await expect(panel.getByRole("link", { name: "Get started" })).toBeInViewport();
  // The panel spans from below the header to the bottom of the viewport.
  await expect.poll(async () => (await panel.boundingBox())?.height).toBeGreaterThan(700);
  // Locking scroll must not widen the page or move the header controls.
  expect((await page.getByRole("banner").boundingBox())?.width).toBe(bannerBefore?.width);
  const closeMenu = page.getByRole("button", { name: "Close navigation menu" });
  expect((await closeMenu.boundingBox())?.x).toBe(triggerBefore?.x);
});
