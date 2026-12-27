import { expect, test } from "@playwright/test";

const loginUrlPattern = /\/en\/auth\/login(?:\?|$)/;
const darkClassPattern = /dark/;
const themeButtonNamePattern = /Switch to .* theme/;

test("shows the public marketplace entry points", async ({ page }) => {
  await page.goto("/en");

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
  await page.goto("/en");

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );

  expect(hasOverflow).toBe(false);
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeVisible();
});

test("supports desktop navigation menus and Escape dismissal", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");

  const trigger = page.getByRole("button", { name: "Find Services" });
  await trigger.click();
  const submenu = page.locator("#desktop-services-menu");
  await expect(submenu.getByRole("link", { name: "Browse categories" })).toBeVisible();
  await expect(submenu.getByRole("link", { name: "Find local professionals" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(submenu).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const [name, id] of [
  ["Find Services", "services"],
  ["For Service Providers", "providers"],
  ["About", "about"],
]) {
  test(`aligns the ${name} submenu with its arrow-marked trigger`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/en");

    const trigger = page.getByRole("button", { name, exact: true });
    await expect(trigger.locator("svg")).toHaveCount(1);
    await trigger.click();

    const submenu = page.locator(`#desktop-${id}-menu`);
    await expect(submenu).toBeVisible();
    await expect
      .poll(async () => {
        const triggerBox = await trigger.boundingBox();
        const submenuBox = await submenu.boundingBox();

        return triggerBox && submenuBox
          ? Math.abs(triggerBox.x - submenuBox.x)
          : Number.POSITIVE_INFINITY;
      })
      .toBeLessThanOrEqual(1);
  });
}

test("supports desktop hover and keyboard menu entry", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");

  const trigger = page.getByRole("button", { name: "Find Services" });
  await expect(trigger).toBeEnabled();
  await trigger.hover();
  const submenu = page.locator("#desktop-services-menu");
  await expect(submenu).toBeVisible();
  await trigger.click();
  await expect(submenu).toBeVisible();

  const firstLink = submenu.getByRole("link").first();
  const linkBox = await firstLink.boundingBox();
  expect(linkBox).not.toBeNull();
  if (linkBox) {
    await page.mouse.move(linkBox.x + linkBox.width / 2, linkBox.y + linkBox.height / 2, {
      steps: 12,
    });
  }
  await expect(submenu).toBeVisible();
  await trigger.focus();
  await page.keyboard.press("Escape");
  await expect(submenu).toBeHidden();
  await trigger.press("ArrowDown");
  await expect(firstLink).toBeFocused();
});

test("closes desktop navigation when clicking outside", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en");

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
  await page.goto("/en");

  const openMenu = page.getByRole("button", { name: "Open navigation menu" });
  await expect(openMenu.locator("[data-mobile-menu-line]")).toHaveCount(2);
  await openMenu.click();
  const closeMenu = page.getByRole("button", { name: "Close navigation menu" });
  await expect(closeMenu).toBeVisible();
  await expect(closeMenu.locator("[data-mobile-menu-line]")).toHaveCount(2);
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
  await page.goto("/en");

  await page.getByRole("link", { name: "Find a service", exact: true }).first().click();
  await expect(page).toHaveURL("/en/workers");
  await page.goto("/en");
  await page.getByRole("button", { name: "Find Services" }).click();
  await page.keyboard.press("Escape");

  expect(pageErrors).toEqual([]);
});

test("uses a full-height mobile navigation without preference controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const panel = page.locator("#mobile-navigation-panel");
  await expect(panel).toBeVisible();
  await expect
    .poll(() => panel.evaluate((element) => getComputedStyle(element).backdropFilter))
    .not.toBe("none");
  await expect(panel.getByRole("combobox", { name: "Switch language" })).toHaveCount(0);
  await expect(panel.getByRole("button", { name: themeButtonNamePattern })).toHaveCount(0);
  await expect.poll(async () => (await panel.boundingBox())?.x).toBeCloseTo(0, 3);

  const panelBox = await panel.boundingBox();
  expect(panelBox).not.toBeNull();
  if (panelBox) {
    expect(panelBox.x).toBeCloseTo(0, 3);
    expect(panelBox.width).toBeCloseTo(390, 3);
    expect(panelBox.y).toBeCloseTo(64, 3);
    expect(panelBox.height).toBeCloseTo(780, 3);
  }
});

test("reflows at 320px when a scrollbar gutter is reserved", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/en");
  await page.addStyleTag({
    content: "html { overflow-y: scroll; scrollbar-gutter: stable; }",
  });

  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    minimumBodyWidth: getComputedStyle(document.body).minWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));

  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
  expect(dimensions.minimumBodyWidth).toBe("0px");
});

test("switches to dark theme and keeps the preference", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();

  await expect(page.locator("html")).toHaveClass(darkClassPattern);

  await page.reload();

  await expect(page.locator("html")).toHaveClass(darkClassPattern);
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
});

test("keeps the mobile footer theme control available outside navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");

  const footerToggle = page
    .getByRole("contentinfo")
    .getByRole("button", { name: "Switch to dark theme" });
  await expect(footerToggle).toBeVisible();
  await footerToggle.click();

  await expect(page.locator("html")).toHaveClass(darkClassPattern);
  await page.reload();
  await expect(
    page.getByRole("contentinfo").getByRole("button", { name: "Switch to light theme" }),
  ).toBeVisible();
});

test("keeps category discovery informational until filtering exists", async ({ page }) => {
  await page.goto("/en");

  const categories = page.locator("#services");
  await expect(categories.getByRole("listitem")).toHaveCount(4);
  await expect(categories.getByRole("listitem").getByRole("link")).toHaveCount(0);
  await expect(categories.getByRole("link", { name: "Explore local professionals" })).toBeVisible();
});

test("scrolls provider navigation directly to the provider audience", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/en");
  await page.getByRole("contentinfo").getByRole("link", { name: "Provider benefits" }).click();

  const providerCard = page.locator("#for-providers");
  await expect(providerCard).toBeVisible();
  await expect.poll(async () => (await providerCard.boundingBox())?.y).toBeGreaterThanOrEqual(64);
  await expect.poll(async () => (await providerCard.boundingBox())?.y).toBeLessThanOrEqual(144);
});

test("uses readable contrast in the closing and provider actions", async ({ page }) => {
  await page.goto("/en");

  const contrastRatios = await page.evaluate(() => {
    const getContrast = (selector: string) => {
      const element = document.querySelector(selector);
      if (!(element instanceof HTMLElement)) {
        return 0;
      }

      const colorContext = document.createElement("canvas").getContext("2d");
      if (!colorContext) {
        return 0;
      }
      const toRgb = (value: string) => {
        colorContext.clearRect(0, 0, 1, 1);
        colorContext.fillStyle = value;
        colorContext.fillRect(0, 0, 1, 1);
        return Array.from(colorContext.getImageData(0, 0, 1, 1).data).slice(0, 3);
      };
      const luminance = (values: number[]) =>
        values
          .map((channel) => {
            const normalized = channel / 255;
            return normalized <= 0.04045
              ? normalized / 12.92
              : ((normalized + 0.055) / 1.055) ** 2.4;
          })
          .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);

      const foreground = luminance(toRgb(getComputedStyle(element).color));
      let backgroundElement: HTMLElement | null = element;
      let background = [255, 255, 255];
      while (backgroundElement) {
        const color = getComputedStyle(backgroundElement).backgroundColor;
        if (color !== "rgba(0, 0, 0, 0)") {
          background = toRgb(color);
          break;
        }
        backgroundElement = backgroundElement.parentElement;
      }
      const backgroundLuminance = luminance(background);
      return (
        (Math.max(foreground, backgroundLuminance) + 0.05) /
        (Math.min(foreground, backgroundLuminance) + 0.05)
      );
    };

    return {
      ctaDescription: getContrast("[data-landing-cta-description]"),
      ctaAction: getContrast("[data-landing-cta-primary]"),
      providerAction: getContrast("[data-provider-action]"),
    };
  });

  expect(contrastRatios.ctaDescription).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatios.ctaAction).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatios.providerAction).toBeGreaterThanOrEqual(4.5);
});

for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440]) {
  test(`keeps the ${width}px English landing page within the viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/en");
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
  await page.goto("/en");

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(page.locator("#mobile-navigation-panel")).toBeVisible();
  await page.getByRole("button", { name: "Find Services" }).click();
  await expect(page.getByRole("link", { name: "Find local professionals" })).toBeVisible();
});

test("protects authenticated routes before authentication is connected", async ({ page }) => {
  await page.goto("/en/app");

  await expect(page).toHaveURL(loginUrlPattern);
  await expect(page.getByRole("heading", { name: "Sign in to Loknibo" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});
