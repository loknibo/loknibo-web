import { expect, test } from "@playwright/test";

const loginUrlPattern = /\/auth\/login(?:\?|$)/;
const darkClassPattern = /dark/;

test("shows the public marketplace entry points", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Find the help you need, close to home." }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Find a worker" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Browse jobs" })).toBeVisible();
  await expect(page.locator(".eyebrow")).toHaveCount(0);
});

test("renders the public page without mobile overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );

  expect(hasOverflow).toBe(false);
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
});

test("switches to dark theme and keeps the preference", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();

  await expect(page.locator("html")).toHaveClass(darkClassPattern);

  await page.reload();

  await expect(page.locator("html")).toHaveClass(darkClassPattern);
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
});

test("protects authenticated routes before authentication is connected", async ({ page }) => {
  await page.goto("/app");

  await expect(page).toHaveURL(loginUrlPattern);
  await expect(page.getByRole("heading", { name: "Sign in to Loknibo" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});
