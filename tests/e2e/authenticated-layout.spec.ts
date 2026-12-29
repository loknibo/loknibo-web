import { expect, type Page, test } from "@playwright/test";

const appUrlPattern = /\/en\/app$/;
const clientUrlPattern = /\/en\/app\/client$/;
const findWorkUrlPattern = /\/en\/app\/find-work$/;
const profileUrlPattern = /\/en\/profile$/;
const settingsUrlPattern = /\/en\/settings$/;
const loginUrlPattern = /\/en\/auth\/login/;
const verifyEmailLoginPattern = /\/en\/auth\/verify\?method=email&purpose=login$/;
const mockSessionStorageKey = "loknibo:mock-auth-session";

async function signIn(page: Page) {
  await page.goto("/en/auth/login?method=email");
  await page.getByLabel("Email address").fill("demo@loknibo.test");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(verifyEmailLoginPattern);
  await page.getByLabel("Verification code").fill("123456");
  await expect(page).toHaveURL(appUrlPattern);
}

async function selectLanguage(page: Page, currentName: string, targetName: string) {
  await page.getByRole("combobox", { name: currentName }).click();
  await page.getByRole("option", { name: targetName, exact: true }).click();
}

test("keeps the desktop sidebar expanded and highlights the active page", async ({ page }) => {
  await signIn(page);

  const sidebar = page.locator('[data-slot="sidebar"]');
  const sidebarContainer = page.locator('[data-slot="sidebar-container"]');

  await expect(sidebar).toHaveAttribute("data-state", "expanded");
  await expect(sidebarContainer).toHaveCSS("width", "256px");

  // No desktop collapse toggle is exposed.
  await expect(page.getByRole("button", { name: "Toggle navigation sidebar" })).toBeHidden();

  const navigation = page.getByRole("navigation", { name: "Application navigation" });
  const overview = navigation.getByRole("link", { name: "Overview" });
  const client = navigation.getByRole("link", { name: "Client" });
  const findWork = navigation.getByRole("link", { name: "Find work" });

  await expect(overview).toBeVisible();
  await expect(client).toBeVisible();
  await expect(findWork).toBeVisible();

  // The sidebar is workspace-only: no account entry remains.
  await expect(navigation.getByRole("link", { name: "Profile" })).toHaveCount(0);

  // Overview matches exactly and does not stay active on nested routes.
  await expect(overview).toHaveAttribute("aria-current", "page");

  await client.click();
  await expect(page).toHaveURL(clientUrlPattern);
  await expect(page.getByRole("heading", { name: "Service seeker workspace" })).toBeVisible();
  await expect(client).toHaveAttribute("aria-current", "page");
  await expect(overview).not.toHaveAttribute("aria-current", "page");

  await findWork.click();
  await expect(page).toHaveURL(findWorkUrlPattern);
  await expect(page.getByRole("heading", { name: "Service provider workspace" })).toBeVisible();
  await expect(findWork).toHaveAttribute("aria-current", "page");
});

test("collapses the sidebar to an icon rail with tooltips between sm and lg", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 800 });
  await signIn(page);

  const sidebar = page.locator('[data-slot="sidebar"]');
  await expect(sidebar).toHaveAttribute("data-state", "collapsed");
  await expect(sidebar).toHaveAttribute("data-collapsible", "icon");

  // The off-canvas drawer trigger is only for narrow (< sm) screens.
  await expect(page.getByRole("button", { name: "Toggle navigation sidebar" })).toBeHidden();

  const navigation = page.getByRole("navigation", { name: "Application navigation" });
  const client = navigation.getByRole("link", { name: "Client" });

  // Hovering a collapsed icon reveals the page name.
  await client.hover();
  await expect(page.locator('[data-slot="tooltip-content"]', { hasText: "Client" })).toBeVisible();

  // The collapsed icon's click area still navigates.
  await client.click();
  await expect(page).toHaveURL(clientUrlPattern);
  await expect(client).toHaveAttribute("aria-current", "page");
});

test("exposes an account menu with profile, settings, and guarded logout", async ({ page }) => {
  await signIn(page);

  const accountTrigger = page.getByRole("button", { name: "Open account menu" });
  await expect(accountTrigger).toBeVisible();

  // Keyboard opens the menu and moves focus into it.
  await accountTrigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Profile" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Settings" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Log out" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: "Profile" })).toHaveCount(0);

  await accountTrigger.click();
  await page.getByRole("menuitem", { name: "Profile" }).click();
  await expect(page).toHaveURL(profileUrlPattern);

  await accountTrigger.click();
  await page.getByRole("menuitem", { name: "Settings" }).click();
  await expect(page).toHaveURL(settingsUrlPattern);

  // Logout requires explicit confirmation and can be cancelled.
  await accountTrigger.click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Log out of Loknibo?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(settingsUrlPattern);

  // Confirming logout clears the mock session and returns to the login route.
  await accountTrigger.click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  await page
    .getByRole("alertdialog", { name: "Log out of Loknibo?" })
    .getByRole("button", { name: "Log out" })
    .click();
  await expect(page).toHaveURL(loginUrlPattern);

  const storedSession = await page.evaluate(
    (key) => window.localStorage.getItem(key),
    mockSessionStorageKey,
  );
  expect(storedSession).toBeNull();

  // Protected routes are no longer reachable after logout.
  await page.goto("/en/app");
  await expect(page).toHaveURL(loginUrlPattern);
});

test("uses a rounded left drawer for mobile navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);

  await page.getByRole("button", { name: "Toggle navigation sidebar" }).click();

  const drawer = page.getByRole("dialog", { name: "Application navigation" });
  await expect(drawer).toBeVisible();
  // The mobile navigation opens from the left as a rounded, floating panel.
  await expect(drawer).toHaveAttribute("data-swipe-direction", "left");
  await expect(drawer).not.toHaveCSS("border-top-left-radius", "0px");

  const drawerNavigation = page.getByRole("navigation", { name: "Application navigation" });
  await expect(drawerNavigation).toBeVisible();
  await expect(drawerNavigation.getByRole("link", { name: "Overview" })).toBeVisible();
  await expect(drawerNavigation.getByRole("link", { name: "Client" })).toBeVisible();
  const drawerBox = await drawer.boundingBox();
  // A left drawer spans the viewport height and anchors to the left edge.
  expect(drawerBox?.height).toBeGreaterThan(500);
  expect(drawerBox?.x ?? Number.POSITIVE_INFINITY).toBeLessThan(24);

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasOverflow).toBe(false);

  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();

  // Header controls remain usable and fit without horizontal overflow at 320px.
  await page.setViewportSize({ width: 320, height: 720 });
  await expect(page.getByRole("button", { name: "Open account menu" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Switch language" })).toBeVisible();
  const narrowOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(narrowOverflow).toBe(false);

  await selectLanguage(page, "Switch language", "বাংলা");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("button", { name: "অ্যাকাউন্ট মেনু খুলুন" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "ভাষা পরিবর্তন করুন" })).toBeVisible();
});
