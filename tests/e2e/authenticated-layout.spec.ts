import { expect, type Page, test } from "@playwright/test";

const appUrlPattern = /\/app$/;
const clientUrlPattern = /\/app\/client$/;
const findWorkUrlPattern = /\/app\/find-work$/;
const verifyEmailLoginPattern = /\/auth\/verify\?method=email&purpose=login$/;
async function signIn(page: Page) {
  await page.goto("/auth/login?method=email");
  await page.getByLabel("Email address").fill("demo@loknibo.test");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(verifyEmailLoginPattern);
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page).toHaveURL(appUrlPattern);
}

async function selectLanguage(page: Page, currentName: string, targetName: string) {
  await page.getByRole("combobox", { name: currentName }).click();
  await page.getByRole("option", { name: targetName, exact: true }).click();
}

test("keeps the desktop sidebar compact and supports mode switching", async ({ page }) => {
  await signIn(page);

  const sidebar = page.locator('[data-slot="sidebar-container"]');
  const trigger = page.getByRole("button", { name: "Toggle navigation sidebar" });

  await expect(page.locator('[data-slot="sidebar"]')).toHaveAttribute("data-state", "collapsed");
  await expect(sidebar).toHaveCSS("width", "48px");
  await expect(page.getByRole("navigation", { name: "Switch workspace mode" })).toBeVisible();

  await page
    .getByRole("navigation", { name: "Switch workspace mode" })
    .getByRole("link", { name: "Client" })
    .click();
  await expect(page).toHaveURL(clientUrlPattern);
  await expect(page.getByRole("heading", { name: "Service seeker workspace" })).toBeVisible();

  await page
    .getByRole("navigation", { name: "Switch workspace mode" })
    .getByRole("link", { name: "Find work" })
    .click();
  await expect(page).toHaveURL(findWorkUrlPattern);
  await expect(page.getByRole("heading", { name: "Service provider workspace" })).toBeVisible();

  await trigger.click();
  await expect(page.locator('[data-slot="sidebar"]')).toHaveAttribute("data-state", "expanded");
  await expect(page.getByRole("link", { name: "Overview" })).toBeVisible();
  const accountMenu = page.getByRole("button", { name: "Account", exact: true });
  await expect(accountMenu).toBeVisible();
  await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
  await accountMenu.click();
  await expect(page.getByRole("link", { name: "Profile", exact: true })).toHaveCount(0);
  await accountMenu.click();
  await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
});

test("uses a rounded bottom drawer for mobile navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);

  await page.getByRole("button", { name: "Toggle navigation sidebar" }).click();

  const drawer = page.getByRole("dialog", { name: "Application navigation" });
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute("data-swipe-direction", "down");
  await expect(drawer).toHaveCSS("border-top-left-radius", "16px");
  await expect(page.getByRole("navigation", { name: "Application navigation" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
  const drawerBox = await drawer.boundingBox();
  expect(drawerBox?.height).toBeGreaterThan(500);

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasOverflow).toBe(false);

  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await page.setViewportSize({ width: 320, height: 720 });
  const modeSwitchBox = await page
    .getByRole("navigation", { name: "Switch workspace mode" })
    .boundingBox();
  const languageBox = await page.getByRole("combobox", { name: "Switch language" }).boundingBox();

  if (!modeSwitchBox || !languageBox) {
    throw new Error("Expected mobile header controls to have layout boxes.");
  }

  expect(modeSwitchBox.x + modeSwitchBox.width).toBeLessThanOrEqual(languageBox.x);

  await selectLanguage(page, "Switch language", "বাংলা");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  const banglaModeSwitch = page.getByRole("navigation", { name: "ওয়ার্কস্পেস মোড বদলান" });
  const banglaLanguage = page.getByRole("combobox", { name: "ভাষা পরিবর্তন করুন" });
  await expect(banglaModeSwitch).toBeVisible();
  await expect(banglaLanguage).toBeVisible();
  await expect
    .poll(async () =>
      Boolean((await banglaModeSwitch.boundingBox()) && (await banglaLanguage.boundingBox())),
    )
    .toBe(true);
  const banglaModeSwitchBox = await banglaModeSwitch.boundingBox();
  const banglaLanguageBox = await banglaLanguage.boundingBox();

  if (!banglaModeSwitchBox || !banglaLanguageBox) {
    throw new Error("Expected localized mobile header controls to have layout boxes.");
  }

  expect(banglaModeSwitchBox.x + banglaModeSwitchBox.width).toBeLessThanOrEqual(
    banglaLanguageBox.x,
  );
});
