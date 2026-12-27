import { expect, test } from "@playwright/test";

const pageHeading = "Looks like you've taken a wrong turn.";

test("renders the localized 404 page with valid recovery links", async ({ page }) => {
  await page.goto("/en/not-a-real-page");

  await expect(page).toHaveTitle("Page not found | Loknibo");
  await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
  await expect(page.getByRole("heading", { name: pageHeading })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to homepage" })).toHaveAttribute("href", "/en");
  await expect(page.getByRole("link", { name: "Discover services" })).toHaveAttribute(
    "href",
    "/en/workers",
  );
  await expect(page.getByRole("link", { name: "How It Works" })).toHaveAttribute(
    "href",
    "/en#how-it-works",
  );
  await expect(page.getByRole("link", { name: "Become a professional" })).toHaveAttribute(
    "href",
    "/en/auth/register",
  );
});

test("goes back when a useful same-origin history entry exists", async ({ page }) => {
  await page.goto("/en");
  await page.goto("/en/not-a-real-page");
  await expect(page.locator("html")).toHaveAttribute("data-tanstack-devtools-theme", "light");
  await page.getByRole("button", { name: "Go back" }).click();

  await expect(page).toHaveURL("/en");
});

test("falls back to the localized homepage without useful history", async ({ page }) => {
  await page.goto("/en/not-a-real-page");
  await expect(page.locator("html")).toHaveAttribute("data-tanstack-devtools-theme", "light");
  await page.getByRole("button", { name: "Go back" }).click();

  await expect(page).toHaveURL("/en");
});

test("localizes the 404 page and keeps the Bangla actions usable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/bn/not-a-real-page");

  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page).toHaveTitle("পাতাটি পাওয়া যায়নি | Loknibo");
  await expect(page.getByRole("heading", { name: "মনে হচ্ছে আপনি ভুল পথে এসেছেন।" })).toBeVisible();
  await expect(page.getByRole("link", { name: "হোমপেজে ফিরে যান" })).toHaveAttribute("href", "/bn");
  await expect(page.getByRole("button", { name: "ফিরে যান" })).toBeVisible();
});

for (const width of [320, 390, 768, 1440]) {
  test(`keeps the ${width}px 404 page within the viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/en/not-a-real-page");

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );

    expect(hasOverflow).toBe(false);
    await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Go back" })).toBeVisible();
  });
}
