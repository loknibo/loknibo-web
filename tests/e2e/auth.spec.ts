import { expect, test } from "@playwright/test";

const appUrlPattern = /\/app$/;
const loginUrlPattern = /\/auth\/login$/;
const onboardingUrlPattern = /\/onboarding$/;
const verificationUrlPattern = /\/auth\/verify-email\?/;
const authPaths = [
  "/auth/login",
  "/auth/register",
  "/auth/verify-email?email=nadia%40loknibo.test",
  "/auth/forgot-password",
  "/auth/reset-password?token=loknibo-mock-reset",
  "/auth/google/callback?scenario=cancelled",
];

test("renders the focused auth layout and validates login", async ({ page }) => {
  await page.goto("/auth/login");

  await expect(page.getByRole("heading", { name: "Sign in to Loknibo" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary navigation" })).toHaveCount(0);
  await expect(page.getByRole("banner").getByRole("link", { name: "Sign in" })).toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "Switch language" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
  await expect(
    page.getByRole("complementary").getByRole("heading", {
      name: "Find help and work, closer to home.",
    }),
  ).toBeVisible();
  await expect(page.locator("main").locator("h1, h2").first()).toHaveText("Sign in to Loknibo");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
  await expect(page.locator(".eyebrow")).toHaveCount(0);
  await expect(page.locator("input[placeholder]")).toHaveCount(0);

  await page.getByLabel("Email address").fill("not-an-email");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await expect(page.getByText("This field is required.")).toBeVisible();

  await page.getByLabel("Email address").fill("network@loknibo.test");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const errorState = page.getByRole("alert");

  await expect(errorState).toContainText("The authentication service is unavailable. Try again.");
  await page.getByRole("button", { name: "Dismiss error" }).click();
  await expect(errorState).toHaveCount(0);
});

test("signs in with the mock email service", async ({ page }) => {
  await page.goto("/auth/login");

  await page.getByLabel("Email address").fill("demo@loknibo.test");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  const submitButton = page.locator('form button[type="submit"]');
  const idleWidth = await submitButton.evaluate((element) => element.getBoundingClientRect().width);
  await submitButton.click();
  await expect(page.getByRole("status")).toBeVisible();
  const loadingWidth = await submitButton.evaluate(
    (element) => element.getBoundingClientRect().width,
  );

  expect(loadingWidth).toBe(idleWidth);

  await expect(page).toHaveURL(appUrlPattern);
  await expect(page.getByRole("heading", { name: "Your Loknibo workspace" })).toBeVisible();
});

test("signs in with a Bangladeshi phone number and OTP", async ({ page }) => {
  await page.goto("/auth/login");

  await page.getByRole("button", { name: "Phone", exact: true }).click();
  const phoneInput = page.getByLabel("Mobile number");

  await phoneInput.fill("01212345678");
  await page.getByRole("button", { name: "Send verification code" }).click();
  await expect(
    page.getByText("Enter 11 digits starting with 013, 014, 015, 016, 017, 018, or 019."),
  ).toBeVisible();

  await phoneInput.fill("01712345678");
  await page.getByRole("button", { name: "Send verification code" }).click();
  await expect(page.locator("strong", { hasText: "+8801712345678" })).toBeVisible();
  await expect(page).toHaveURL(loginUrlPattern);

  await page.getByLabel("Verification code").fill("000000");
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page.getByText("This verification code is invalid or expired.")).toBeVisible();

  await page.getByLabel("Verification code").clear();
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify and sign in" }).click();

  await expect(page).toHaveURL(appUrlPattern);
});

test("keeps phone sign-in localized and usable at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/bn/auth/login");

  await page.getByRole("button", { name: "ফোন", exact: true }).click();
  await expect(page.getByText("+880", { exact: true })).toBeVisible();
  const methodButtonBox = await page
    .getByRole("button", { name: "ফোন", exact: true })
    .boundingBox();
  expect(methodButtonBox?.height).toBeGreaterThanOrEqual(44);
  await page.getByLabel("মোবাইল নম্বর").fill("01312345678");
  await page.getByRole("button", { name: "যাচাই কোড পাঠান" }).click();
  await expect(page.getByLabel("যাচাই কোড")).toBeVisible();

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasOverflow).toBe(false);
});

test("completes registration and mock email verification", async ({ page }) => {
  await page.goto("/auth/register");

  await page.getByLabel("Full name").fill("Nadia Rahman");
  await page.getByLabel("Email address").fill("nadia@loknibo.test");
  await page.getByLabel("Create a password", { exact: true }).fill("Password1");
  await page.getByLabel("Confirm password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Create account", exact: true }).click();

  await expect(page).toHaveURL(verificationUrlPattern);
  await expect(page.getByRole("heading", { name: "Verify your email" })).toBeVisible();
  await expect(page.locator("strong", { hasText: "nadia@loknibo.test" })).toBeVisible();
  await page.getByRole("button", { name: "Send a new code" }).click();
  await expect(page.getByText("A new verification code is ready.")).toBeVisible();

  await page.getByLabel("Verification code").fill("000000");
  await page.getByRole("button", { name: "Verify email", exact: true }).click();
  await expect(page.getByText("This verification code is invalid or expired.")).toBeVisible();
  await page.getByLabel("Verification code").clear();
  await page.getByLabel("Verification code").fill("123456");
  await expect(page.getByLabel("Verification code")).toHaveValue("123456");
  await page.getByRole("button", { name: "Verify email", exact: true }).click();

  await expect(page).toHaveURL(onboardingUrlPattern);
  await expect(page.getByRole("heading", { name: "Set up your account" })).toBeVisible();
});

test("does not resend verification for a malformed email URL", async ({ page }) => {
  await page.goto("/auth/verify-email?email=not-an-email");

  await page.getByRole("button", { name: "Send a new code" }).click();

  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await expect(page.getByText("A new verification code is ready.")).toHaveCount(0);
});

test("completes the mock password reset flow", async ({ page }) => {
  await page.goto("/auth/forgot-password");

  await page.getByLabel("Email address").fill("nadia@loknibo.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

  await page.getByRole("link", { name: "Open reset form" }).click();
  await page.getByLabel("New password", { exact: true }).fill("NewPassword1");
  await page.getByLabel("Confirm new password", { exact: true }).fill("NewPassword1");
  await page.getByRole("button", { name: "Update password" }).click();

  await expect(page.getByRole("heading", { name: "Password updated" })).toBeVisible();
  await page.getByRole("link", { name: "Continue to sign in" }).click();
  await expect(page).toHaveURL(loginUrlPattern);
});

test("handles Google callback success and cancellation", async ({ page }) => {
  await page.goto("/auth/login");
  await page.getByRole("button", { name: "Continue with Google" }).click();

  await expect(page).toHaveURL(appUrlPattern);

  await page.goto("/auth/google/callback?scenario=cancelled");
  await expect(page.getByRole("heading", { name: "Google sign-in was cancelled" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to sign in" })).toBeVisible();
});

test("supports the Bangla auth flow without a footer", async ({ page }) => {
  await page.goto("/bn/auth/login");

  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("combobox", { name: "ভাষা পরিবর্তন করুন" })).toHaveValue("bn");
  await expect(page.getByRole("combobox", { name: "ভাষা পরিবর্তন করুন" })).toBeEnabled({
    timeout: 15_000,
  });
  await expect(page.getByRole("heading", { name: "লোকনিবোতে সাইন ইন করুন" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Google দিয়ে চালিয়ে যান" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
});

test("shows auth context only where the focused desktop layout allows it", async ({ page }) => {
  await page.goto("/auth/login");
  await expect(page.getByRole("complementary")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("complementary")).toBeHidden();

  await page.goto("/auth/forgot-password");
  await expect(page.getByRole("complementary")).toHaveCount(0);
});

for (const path of authPaths) {
  test(`keeps ${path} usable on a narrow mobile viewport`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );

    expect(hasOverflow, path).toBe(false);
  });
}

test("supports keyboard navigation through login controls", async ({ page }) => {
  await page.goto("/auth/login");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeEnabled({
    timeout: 15_000,
  });

  const emailInput = page.getByLabel("Email address");
  const passwordInput = page.getByLabel("Password", { exact: true });

  await emailInput.focus();
  await page.keyboard.press("Tab");

  await expect(passwordInput).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Show password" })).toBeFocused();

  await passwordInput.fill("Password1");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(passwordInput).toHaveAttribute("type", "text");
  const hideButton = page.getByRole("button", { name: "Hide password" });
  const restingBox = await hideButton.boundingBox();
  await expect(hideButton).toBeVisible();

  await hideButton.hover();
  await page.mouse.down();
  const pressedBox = await hideButton.boundingBox();
  expect(pressedBox?.y).toBe(restingBox?.y);

  await page.mouse.up();
  await expect(passwordInput).toHaveAttribute("type", "password");
});
