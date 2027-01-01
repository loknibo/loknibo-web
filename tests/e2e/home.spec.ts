import { expect, test } from "@playwright/test";

const loginUrlPattern = /\/en\/auth\/login(?:\?|$)/;
const darkClassPattern = /dark/;
const themeButtonNamePattern = /Switch to .* theme/;

test("shows the public marketplace entry points", async ({ page }) => {
  await page.goto("/en");

  await expect(
    page.getByRole("heading", { name: "Good work starts with the right person." }),
  ).toBeVisible();
  await expect(page.getByRole("form", { name: "Search for a service" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Become a provider", exact: true }).first(),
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

test("uses one desktop navigation across public pages", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });

  for (const [path, title] of [
    ["/en", "Loknibo | Good work starts with the right person"],
    ["/en/discover", "Explore services | Loknibo"],
    ["/en/how-it-works", "How Loknibo works | Loknibo"],
    ["/en/for-professionals", "Become a provider | Loknibo"],
    ["/en/about", "About Loknibo | Loknibo"],
  ] as const) {
    // biome-ignore lint/performance/noAwaitInLoops: this test intentionally reuses one browser page.
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    const navigation = page.locator("header nav").first();
    await expect(
      navigation.getByRole("link", { name: "Explore services", exact: true }),
    ).toBeVisible();
    await expect(navigation.getByRole("link", { name: "How it works" })).toBeVisible();
    await expect(
      navigation.getByRole("link", { name: "Become a provider", exact: true }),
    ).toBeVisible();
    await expect(page.locator("header nav")).toHaveCount(1);
  }
});

test("supports mobile navigation and Escape dismissal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/discover");

  const openMenu = page.getByRole("button", { name: "Open navigation menu" });
  await expect(openMenu.locator("[data-mobile-menu-line]")).toHaveCount(2);
  await expect(openMenu).toBeEnabled();
  await openMenu.evaluate((button: HTMLButtonElement) => button.click());
  const closeMenu = page.getByRole("button", { name: "Close navigation menu" });
  await expect(closeMenu).toBeVisible();
  const panel = page.locator("#mobile-navigation-panel");
  await expect(panel.getByRole("link", { name: "Explore services", exact: true })).toBeVisible();
  await expect(panel.getByRole("link", { name: "How it works" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(openMenu).toBeVisible();
  await expect(openMenu).toBeFocused();
});

test("renders landing interactions without browser errors", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("/en");

  const searchButton = page.getByRole("button", { name: "Search", exact: true });
  await expect(searchButton).toBeEnabled();
  await page.getByLabel("What service do you need?").fill("AC repair");
  await searchButton.click();
  // Search submits to seeker discovery, which sits behind sign-in.
  await expect(page).toHaveURL(loginUrlPattern);
  await page.goto("/en");
  await page.getByRole("link", { name: "Explore services", exact: true }).first().click();
  await expect(page).toHaveURL("/en/discover");

  expect(pageErrors).toEqual([]);
});

test("uses a full-height mobile navigation without preference controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");

  const openMenu = page.getByRole("button", { name: "Open navigation menu" });
  await expect(openMenu).toBeEnabled();
  await openMenu.evaluate((button: HTMLButtonElement) => button.click());
  const panel = page.locator("#mobile-navigation-panel");
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("combobox", { name: "Switch language" })).toHaveCount(0);
  await expect(panel.getByRole("button", { name: themeButtonNamePattern })).toHaveCount(0);

  // Wait for the entrance animation to settle before measuring.
  await expect.poll(async () => (await panel.boundingBox())?.y).toBeCloseTo(64, 1);
  const panelBox = await panel.boundingBox();
  expect(panelBox).not.toBeNull();
  if (panelBox) {
    expect(panelBox.x).toBeCloseTo(0, 3);
    expect(panelBox.width).toBeCloseTo(390, 3);
    expect(panelBox.y).toBeCloseTo(64, 1);
    expect(panelBox.height).toBeCloseTo(780, 1);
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

test("links each popular service to its category", async ({ page }) => {
  await page.goto("/en");

  const categories = page.locator("#services");
  const categoryLinks = categories.locator('a[href^="/en/seeker/categories/"]');
  await expect(categoryLinks).toHaveCount(7);
  await expect(categories.getByRole("link", { name: "Explore all services" })).toBeVisible();
});

test("routes provider navigation to the shared professionals page", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/en");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Become a provider", exact: true })
    .click();

  await expect(page).toHaveURL("/en/for-professionals");
  await expect(
    page.getByRole("heading", { name: "Turn your skills into opportunities." }),
  ).toBeVisible();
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

  const openMenu = page.getByRole("button", { name: "Open navigation menu" });
  await expect(openMenu).toBeEnabled();
  await openMenu.evaluate((button: HTMLButtonElement) => button.click());
  const panel = page.locator("#mobile-navigation-panel");
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("link", { name: "Become a provider", exact: true })).toBeVisible();
});

test("protects authenticated routes before authentication is connected", async ({ page }) => {
  await page.goto("/en/app");

  await expect(page).toHaveURL(loginUrlPattern);
  await expect(page.getByRole("heading", { name: "Sign in to Loknibo" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});
