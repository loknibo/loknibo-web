import { expect, test } from "@playwright/test";

const loginUrlPattern = /\/auth\/login(?:\?|$)/;
const darkClassPattern = /dark/;

test("shows the public marketplace entry points", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Find trusted help for the things that matter." }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Find a service", exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Become a service provider", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".eyebrow")).toHaveCount(0);
});

test("renders the public page without narrow mobile overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );

  expect(hasOverflow).toBe(false);
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeVisible();
});

test("supports desktop navigation menus and Escape dismissal", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");

  const trigger = page.getByRole("button", { name: "Find Services" });
  await trigger.click();
  const submenu = page.locator("#desktop-services-menu");
  await expect(submenu.getByRole("link", { name: "Browse categories" })).toBeVisible();
  await expect(submenu.getByRole("link", { name: "Find local professionals" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(submenu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("supports desktop hover and keyboard menu entry", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");

  const trigger = page.getByRole("button", { name: "Find Services" });
  await expect(trigger).toBeEnabled();
  await trigger.hover();
  const submenu = page.locator("#desktop-services-menu");
  await expect(submenu).toBeVisible();

  await trigger.focus();
  await page.keyboard.press("Escape");
  await expect(submenu).toBeHidden();
  await trigger.press("ArrowDown");
  await expect(submenu.getByRole("link").first()).toBeFocused();
});

test("closes desktop navigation when clicking outside", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  await page.getByRole("button", { name: "About", exact: true }).click();
  await expect(
    page.locator("#desktop-about-menu").getByRole("link", { name: "About Loknibo" }),
  ).toBeVisible();

  await page
    .getByRole("heading", { name: "Find trusted help for the things that matter." })
    .click();
  await expect(page.locator("#desktop-about-menu")).toBeHidden();
});

test("supports mobile navigation and nested menu transitions", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const closeMenu = page.getByRole("button", { name: "Close navigation menu" });
  await expect(closeMenu).toBeVisible();
  await expect(page.getByRole("button", { name: "For Service Providers" })).toBeVisible();

  await page.getByRole("button", { name: "For Service Providers" }).click();
  await expect(page.getByRole("button", { name: "Back to navigation" })).toBeFocused();
  await expect(
    page.locator("#mobile-navigation-panel").getByRole("link", { name: "Become a provider" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Back to navigation" }).click();
  await expect(page.getByRole("button", { name: "For Service Providers" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeVisible();
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(page.getByRole("button", { name: "For Service Providers" })).toBeVisible();
});

test("renders landing interactions without browser errors", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("/");

  await page.getByRole("link", { name: "Find a service", exact: true }).first().click();
  await expect(page).toHaveURL("/workers");
  await page.goto("/");
  await page.getByRole("button", { name: "Find Services" }).click();
  await page.keyboard.press("Escape");

  expect(pageErrors).toEqual([]);
});

test("switches to dark theme and keeps the preference", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();

  await expect(page.locator("html")).toHaveClass(darkClassPattern);

  await page.reload();

  await expect(page.locator("html")).toHaveClass(darkClassPattern);
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
});

for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440]) {
  test(`keeps the ${width}px English landing page within the viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );

    expect(hasOverflow, `English overflow at ${width}px`).toBe(false);
  });
}

for (const width of [320, 360, 390, 430, 768]) {
  test(`keeps the ${width}px Bangla landing page within the viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/bn");

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );

    expect(hasOverflow, `Bangla overflow at ${width}px`).toBe(false);
  });
}

test("honors reduced motion while keeping menus functional", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(page.locator("#mobile-navigation-panel")).toBeVisible();
  await page.getByRole("button", { name: "Find Services" }).click();
  await expect(page.getByRole("link", { name: "Find local professionals" })).toBeVisible();
});

test("protects authenticated routes before authentication is connected", async ({ page }) => {
  await page.goto("/app");

  await expect(page).toHaveURL(loginUrlPattern);
  await expect(page.getByRole("heading", { name: "Sign in to Loknibo" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});
