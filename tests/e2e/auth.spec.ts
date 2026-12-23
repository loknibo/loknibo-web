import { expect, type Page, test } from "@playwright/test";

const preferenceKey = "loknibo:last-auth-method";
const appUrlPattern = /\/app$/;
const onboardingUrlPattern = /\/onboarding$/;
const verifyPhonePattern = /\/auth\/verify\?method=phone&purpose=(login|register)$/;
const verifyEmailLoginPattern = /\/auth\/verify\?method=email&purpose=login$/;
const verifyPhoneRegisterPattern = /\/auth\/verify\?method=phone&purpose=register$/;
const verifyEmailRegisterPattern = /\/auth\/verify\?method=email&purpose=register$/;
const phoneLoginReasonPattern = /\/auth\/login\?method=phone&reason=authentication-required$/;
const banglaVerifyPhonePattern = /\/bn\/auth\/verify\?method=phone&purpose=login$/;
const emailLoginPattern = /\/auth\/login\?method=email$/;
const otherOptionsPattern = /Other sign-(in|up) options/;
const registerVerificationPattern = /Verify (email|mobile number)/;
const piiUrlPattern = /nadia|loknibo\.test/;
const authPaths = [
  "/auth/login",
  "/auth/register",
  "/auth/verify?method=phone&purpose=login",
  "/auth/forgot-password",
  "/auth/reset-password?token=loknibo-mock-reset",
  "/auth/google/callback?scenario=cancelled",
];

async function openOtherOptions(page: Page) {
  await page.getByRole("button", { name: otherOptionsPattern }).click();
}

async function submitPhoneLogin(page: Page, phone = "01712345678") {
  await page.getByLabel("Mobile number").fill(phone);
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(verifyPhonePattern);
}

async function verifyCode(page: Page, purpose: "login" | "register" = "login") {
  await page.getByLabel("Verification code").fill("123456");
  await page
    .getByRole("button", {
      name: purpose === "login" ? "Verify and sign in" : registerVerificationPattern,
    })
    .click();
}

test("renders the focused auth layout and defaults login to phone", async ({ page }) => {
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
  await expect(page.getByLabel("Mobile number")).toBeVisible();
  await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Email address")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Continue with Google" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Other sign-in options" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(page.getByRole("link", { name: "Forgot password?" })).toHaveCount(0);
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
  await expect(page.locator("input[placeholder]")).toHaveCount(0);

  await page.getByLabel("Mobile number").fill("01212345678");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByText("Enter 11 digits starting with 013, 014, 015, 016, 017, 018, or 019."),
  ).toBeVisible();

  await page.getByLabel("Mobile number").fill("01912345678");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "The authentication service is unavailable. Try again.",
  );
});

test("requires OTP for phone login and writes preference only after success", async ({ page }) => {
  await page.goto("/auth/login");
  await submitPhoneLogin(page);

  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBeNull();
  await page.getByLabel("Verification code").fill("000000");
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page.getByText("This verification code is invalid or expired.")).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBeNull();

  await page.getByLabel("Verification code").clear();
  await verifyCode(page);
  await expect(page).toHaveURL(appUrlPattern);
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBe("phone");
  const storedValues = await page.evaluate(() =>
    Object.keys(localStorage).map((key) => localStorage.getItem(key) ?? ""),
  );
  for (const value of storedValues) {
    expect(value).not.toContain("01712345678");
    expect(value).not.toContain("Password1");
    expect(value).not.toContain("123456");
  }
});

test("uses the successful email method on the next login", async ({ page }) => {
  await page.goto("/auth/login");
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign in with email" }).click();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeFocused();
  await page.getByLabel("Email address").fill("demo@loknibo.test");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(verifyEmailLoginPattern);
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBeNull();
  await verifyCode(page);
  await expect(page).toHaveURL(appUrlPattern);
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBe("email");

  await page.evaluate(() => localStorage.removeItem("loknibo:mock-auth-session"));
  await page.goto("/auth/login");
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Forgot password?" })).toBeVisible();
});

test("writes Google preference only after callback success", async ({ page }) => {
  await page.goto("/auth/login");
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Continue with Google" }).click();

  await expect(page).toHaveURL(appUrlPattern);
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBe("google");

  await page.evaluate(() => localStorage.removeItem("loknibo:mock-auth-session"));
  await page.goto("/auth/login");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toHaveCount(0);
  await expect(page.getByLabel("Password", { exact: true })).toHaveCount(0);
});

for (const scenario of ["cancelled", "failure"] as const) {
  test(`does not replace preference after Google ${scenario}`, async ({ page }) => {
    await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), {
      key: preferenceKey,
      value: "email",
    });
    await page.goto(`/auth/google/callback?scenario=${scenario}`);

    await expect(
      page.getByRole("heading", {
        name:
          scenario === "cancelled"
            ? "Google sign-in was cancelled"
            : "Google sign-in could not be completed",
      }),
    ).toBeVisible();
    expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBe("email");
  });
}

test("removes an invalid preference and falls back to phone", async ({ page }) => {
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), {
    key: preferenceKey,
    value: "invalid",
  });
  await page.goto("/auth/login");

  await expect(page.getByLabel("Mobile number")).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBeNull();
});

test("honors explicit method and preserves auth redirect reason", async ({ page }) => {
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), {
    key: preferenceKey,
    value: "phone",
  });
  await page.goto("/auth/login?method=email&reason=authentication-required");

  await expect(page.getByLabel("Email address")).toBeVisible();
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign in with mobile number" }).click();
  await expect(page).toHaveURL(phoneLoginReasonPattern);
});

test("registers by phone by default and then verifies", async ({ page }) => {
  await page.goto("/auth/register");

  await expect(page.getByLabel("Full name")).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toBeVisible();
  await expect(page.getByLabel("Email address")).toHaveCount(0);
  await expect(page.getByLabel("Confirm password")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Other sign-up options" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );

  await page.getByLabel("Full name").fill("Nadia Rahman");
  await page.getByLabel("Mobile number").fill("01312345678");
  await page.getByLabel("Create a password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Create account", exact: true }).click();

  await expect(page).toHaveURL(verifyPhoneRegisterPattern);
  await expect(page.getByRole("heading", { name: "Verify your mobile number" })).toBeVisible();
  await expect(page.locator("strong", { hasText: "+8801312345678" })).toBeVisible();
  await verifyCode(page, "register");
  await expect(page).toHaveURL(onboardingUrlPattern);
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBe("phone");
});

test("registers by email and Google through other options", async ({ page }) => {
  await page.goto("/auth/register");
  await page.getByLabel("Full name").fill("Nadia Rahman");
  await page.getByLabel("Create a password", { exact: true }).fill("Password1");
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign up with email" }).click();

  await expect(page.getByLabel("Full name")).toHaveValue("Nadia Rahman");
  await expect(page.getByLabel("Create a password", { exact: true })).toHaveValue("Password1");
  await page.getByLabel("Email address").fill("nadia@loknibo.test");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page).toHaveURL(verifyEmailRegisterPattern);
  await verifyCode(page, "register");
  await expect(page).toHaveURL(onboardingUrlPattern);

  await page.goto("/auth/register");
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign up with Google" }).click();
  await expect(page).toHaveURL(appUrlPattern);
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBe("google");
});

test("reports phone and email registration collisions", async ({ page }) => {
  await page.goto("/auth/register");
  await page.getByLabel("Full name").fill("Nadia Rahman");
  await page.getByLabel("Mobile number").fill("01712345678");
  await page.getByLabel("Create a password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.getByText("An account already uses this mobile number.")).toBeVisible();

  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign up with email" }).click();
  await page.getByLabel("Email address").fill("existing@loknibo.test");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.getByText("An account already uses this email.")).toBeVisible();
});

test("keeps verification state through reload and language switch", async ({ page }) => {
  await page.goto("/auth/login");
  await submitPhoneLogin(page);

  await expect(page.locator("strong", { hasText: "+8801712345678" })).toBeVisible();
  await page.reload();
  await expect(page.locator("strong", { hasText: "+8801712345678" })).toBeVisible();
  await page.getByRole("combobox", { name: "Switch language" }).selectOption("bn");
  await expect(page).toHaveURL(banglaVerifyPhonePattern);
  await expect(page.locator("strong", { hasText: "+8801712345678" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "আপনার মোবাইল নম্বর যাচাই করুন" })).toBeVisible();
});

test("shows recovery for direct, new-tab, and legacy verification access", async ({
  browser,
  page,
}) => {
  await page.goto("/auth/verify?method=email&purpose=login");
  await expect(page.getByRole("heading", { name: "Start again to get a code" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to sign in" })).toHaveAttribute(
    "href",
    "/auth/login?method=email",
  );

  await page.goto("/auth/verify-email?email=nadia%40loknibo.test");
  await expect(page).toHaveURL(verifyEmailRegisterPattern);
  await expect(page).not.toHaveURL(piiUrlPattern);
  await expect(page.getByRole("link", { name: "Create an account" })).toHaveAttribute(
    "href",
    "/auth/register?method=email",
  );

  const context = await browser.newContext();
  const newPage = await context.newPage();
  await newPage.goto("http://127.0.0.1:3000/auth/login");
  await submitPhoneLogin(newPage);
  await context.close();

  const freshContext = await browser.newContext();
  const freshPage = await freshContext.newPage();
  await freshPage.goto("http://127.0.0.1:3000/auth/verify?method=phone&purpose=login");
  await expect(freshPage.getByRole("heading", { name: "Start again to get a code" })).toBeVisible();
  await freshContext.close();
});

test("resends codes and changes method without putting PII in the URL", async ({ page }) => {
  await page.goto("/auth/login?method=email");
  await page.getByLabel("Email address").fill("demo@loknibo.test");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(verifyEmailLoginPattern);
  expect(page.url()).not.toContain("demo@");
  expect(page.url()).not.toContain("Password1");

  await page.getByRole("button", { name: "Send a new code" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "A new verification code is ready." }),
  ).toBeVisible();
  await expect(page.getByLabel("Verification code")).toHaveValue("");
  await page.getByRole("link", { name: "Use another email" }).click();
  await expect(page).toHaveURL(emailLoginPattern);
});

test("completes and localizes password reset without changing the email recovery flow", async ({
  page,
}) => {
  await page.goto("/auth/forgot-password");
  await page.getByLabel("Email address").fill("nadia@loknibo.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

  await page.getByRole("link", { name: "Open reset form" }).click();
  await page.getByLabel("New password", { exact: true }).fill("NewPassword1");
  await page.getByLabel("Confirm new password", { exact: true }).fill("NewPassword1");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page.getByRole("heading", { name: "Password updated" })).toBeVisible();
});

test("supports Bangla login, registration, and verification", async ({ page }) => {
  await page.goto("/bn/auth/login");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("combobox", { name: "ভাষা পরিবর্তন করুন" })).toBeEnabled({
    timeout: 15_000,
  });
  await expect(page.getByLabel("মোবাইল নম্বর")).toBeVisible();
  await page.getByLabel("মোবাইল নম্বর").fill("01712345678");
  await page.getByLabel("পাসওয়ার্ড", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "সাইন ইন", exact: true }).click();
  await expect(page).toHaveURL(banglaVerifyPhonePattern);
  await expect(page.getByRole("heading", { name: "আপনার মোবাইল নম্বর যাচাই করুন" })).toBeVisible();

  await page.goto("/bn/auth/register");
  await expect(page.getByLabel("পূর্ণ নাম")).toBeVisible();
  await expect(page.getByRole("button", { name: "সাইন আপের অন্য উপায়" })).toBeVisible();
  await page.goto("/bn/auth/verify");
  await expect(page.getByRole("heading", { name: "কোড পেতে আবার শুরু করুন" })).toBeVisible();
});

for (const path of authPaths) {
  test(`keeps ${path} within a 320px viewport`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();

    const trigger = page.getByRole("button", { name: otherOptionsPattern });
    if (await trigger.count()) {
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      const triggerBox = await trigger.boundingBox();
      expect(triggerBox?.height).toBeGreaterThanOrEqual(44);
    }

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow, path).toBe(false);
  });
}

test("keeps the login keyboard order and focus management predictable", async ({ page }) => {
  await page.goto("/auth/login?method=email");
  const email = page.getByLabel("Email address");
  const password = page.getByLabel("Password", { exact: true });
  const disclosure = page.getByRole("button", { name: "Other sign-in options" });
  const passwordToggle = page.getByRole("button", { name: "Show password" });

  await expect(passwordToggle).toBeEnabled({ timeout: 15_000 });
  await email.focus();
  await page.keyboard.press("Tab");
  await expect(password).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(passwordToggle).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Forgot password?" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(disclosure).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Sign in with mobile number" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Create an account" })).toBeFocused();
});
