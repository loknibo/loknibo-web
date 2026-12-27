import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

const banglaLoginPattern = /\/bn\/auth\/login\?reason=authentication-required$/;
const banglaClassPattern = /দৈনন্দিন প্রয়োজন মেটাতে/;
const banglaServerHtmlPattern = /<html[^>]*lang="bn"/;
const banglaJobsUrlPattern = /\/bn\/jobs\?category=plumbing&page=2#filters$/;
const englishJobsUrlPattern = /\/en\/jobs\?category=plumbing&page=2#filters$/;

async function selectLanguage(page: Page, currentName: string, targetName: string) {
  await page.getByRole("combobox", { name: currentName }).click();
  await page.getByRole("option", { name: targetName, exact: true }).click();
}

test("redirects the locale-less root to English", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("renders Bangla SSR language and metadata", async ({ page }) => {
  const response = await page.goto("/bn");
  const html = await response?.text();

  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByText(banglaClassPattern)).toBeVisible();
  await expect(page).toHaveTitle("লোকনিবো | এলাকার সঙ্গে সংযোগ, ভরসার সহায়তা");
  expect(html).toMatch(banglaServerHtmlPattern);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://loknibo.com/bn",
  );
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
    "href",
    "https://loknibo.com/en",
  );
});

test("switches locale without reloading and preserves URL state", async ({ page }) => {
  await page.goto("/en/jobs?category=plumbing&page=2#filters");
  await selectLanguage(page, "Switch language", "বাংলা");

  await expect(page).toHaveURL(banglaJobsUrlPattern);
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("heading", { name: "স্থানীয় কাজ খুঁজুন" })).toBeVisible();

  await selectLanguage(page, "ভাষা পরিবর্তন করুন", "English");

  await expect(page).toHaveURL(englishJobsUrlPattern);
  await expect(page.getByRole("heading", { name: "Find local jobs" })).toBeVisible();
});

test("supports localized dynamic and authenticated routes", async ({ page }) => {
  await page.goto("/bn/jobs/123");

  await expect(page.getByRole("heading", { name: "কাজ 123" })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://loknibo.com/bn/jobs/123",
  );

  await page.goto("/bn/app");

  await expect(page).toHaveURL(banglaLoginPattern);
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("heading", { name: "লোকনিবোতে সাইন ইন করুন" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});

test("keeps unknown locale prefixes as 404 pages", async ({ page }) => {
  await page.goto("/fr/jobs");

  await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Looks like you've taken a wrong turn." }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("renders the Bangla page without mobile overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/bn");

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );

  expect(hasOverflow).toBe(false);
  await expect(
    page.getByRole("heading", { name: "যে কাজে সাহায্য দরকার, কাছের মানুষ খুঁজে নিন।" }),
  ).toBeVisible();
});
