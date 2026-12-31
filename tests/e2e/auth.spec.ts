import { expect, type Page, test } from "@playwright/test";

const preferenceKey = "loknibo:last-auth-method";
const sessionKey = "loknibo:mock-auth-session";
const appUrlPattern = /\/en\/seeker$/;
const searchLoginPattern =
  /\/en\/auth\/login\?reason=authentication-required&redirect=%2Fseeker%2Fsearch%3Fq%3Dplumber%26area%3DMirpur$/;
const searchResultsPattern = /\/en\/seeker\/search\?q=plumber&area=Mirpur$/;
const onboardingUrlPattern = /\/en\/onboarding$/;
const verifyPhonePattern = /\/en\/auth\/verify\?method=phone&purpose=(login|register)$/;
const verifyEmailLoginPattern = /\/en\/auth\/verify\?method=email&purpose=login$/;
const verifyPhoneRegisterPattern = /\/en\/auth\/verify\?method=phone&purpose=register$/;
const verifyEmailRegisterPattern = /\/en\/auth\/verify\?method=email&purpose=register$/;
const phoneLoginReasonPattern = /\/en\/auth\/login\?method=phone&reason=authentication-required$/;
const banglaVerifyPhonePattern = /\/bn\/auth\/verify\?method=phone&purpose=login$/;
const emailLoginPattern = /\/en\/auth\/login\?method=email$/;
const otherOptionsPattern = /Other sign-(in|up) options/;
const resendCountdownPattern = /Resend code in/;
const piiUrlPattern = /nadia|loknibo\.test/;
const invalidPhonePattern =
  /(?:Enter 11 digits starting with 013, 014, 015, 016, 017, 018, or 019\.|Enter a valid Bangladeshi phone number\.)/;
const authPaths = [
  "/en/auth/login",
  "/en/auth/register",
  "/en/auth/verify?method=phone&purpose=login",
  "/en/auth/forgot-password",
  "/en/auth/reset-password?token=loknibo-mock-reset",
  "/en/auth/google/callback?scenario=cancelled",
];

async function openOtherOptions(page: Page) {
  await page.getByRole("button", { name: otherOptionsPattern }).click();
}

async function selectLanguage(page: Page, currentName: string, targetName: string) {
  await page.getByRole("combobox", { name: currentName }).click();
  await page.getByRole("option", { name: targetName, exact: true }).click();
}

async function submitPhoneLogin(page: Page, phone = "01712345678") {
  await page.getByLabel("Mobile number").fill(phone);
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(verifyPhonePattern);
}

async function verifyCode(page: Page) {
  await page.getByLabel("Verification code").fill("123456");
}

test("renders the focused auth layout and defaults login to phone", async ({ page }) => {
  await page.goto("/en/auth/login");

  await expect(page.getByRole("heading", { name: "Sign in to Loknibo" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary navigation" })).toHaveCount(0);
  await expect(page.getByRole("banner").getByRole("link", { name: "Sign in" })).toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "Switch language" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Switch language" })).toHaveCSS("height", "36px");
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
  await expect(
    page.getByRole("complementary").getByRole("heading", {
      name: "Find help and work, closer to home.",
    }),
  ).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toHaveCSS("height", "36px");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toHaveCSS(
    "height",
    "36px",
  );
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
  await expect(page.getByText(invalidPhonePattern)).toBeVisible();

  await page.getByLabel("Mobile number").fill("01912345678");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "The authentication service is unavailable. Try again.",
  );
});

test("requires OTP for phone login and writes preference only after success", async ({ page }) => {
  await page.goto("/en/auth/login");
  await submitPhoneLogin(page);

  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBeNull();
  await expect(page.locator('[data-slot="input-otp-slot"]').first()).toHaveCSS("height", "36px");
  await page.getByLabel("Verification code").fill("000000");
  await expect(page.getByText("This verification code is invalid or expired.")).toBeVisible();
  await expect(page.getByLabel("Verification code")).toBeFocused();
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBeNull();
  expect(await page.evaluate((key) => localStorage.getItem(key), sessionKey)).toBeNull();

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
  await page.goto("/en/auth/login");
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
  await page.goto("/en/auth/login");
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Forgot password?" })).toBeVisible();
});

test("writes Google preference only after callback success", async ({ page }) => {
  await page.goto("/en/auth/login");
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Continue with Google" }).click();

  await expect(page).toHaveURL(appUrlPattern);
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBe("google");

  await page.evaluate(() => localStorage.removeItem("loknibo:mock-auth-session"));
  await page.goto("/en/auth/login");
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
    await page.goto(`/en/auth/google/callback?scenario=${scenario}`);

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
  await page.goto("/en/auth/login");

  await expect(page.getByLabel("Mobile number")).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBeNull();
});

test("honors explicit method and preserves auth redirect reason", async ({ page }) => {
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), {
    key: preferenceKey,
    value: "phone",
  });
  await page.goto("/en/auth/login?method=email&reason=authentication-required");

  await expect(page.getByLabel("Email address")).toBeVisible();
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign in with mobile number" }).click();
  await expect(page).toHaveURL(phoneLoginReasonPattern);
});

test("registers by phone by default and then verifies", async ({ page }) => {
  await page.goto("/en/auth/register");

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
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Enter the verification code before continuing to account setup.",
  );
  await expect(page.getByRole("heading", { name: "Verify your mobile number" })).toBeVisible();
  await expect(page.locator("strong", { hasText: "+8801312345678" })).toBeVisible();
  await verifyCode(page);
  await expect(page).toHaveURL(onboardingUrlPattern);
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBe("phone");
});

test("keeps registration identifiers and method focus across method and language choices", async ({
  page,
}) => {
  await page.goto("/en/auth/register");
  await page.getByLabel("Mobile number").fill("01312345678");
  await page.getByLabel("Full name").fill("Nadia Rahman");
  await page.getByLabel("Create a password", { exact: true }).fill("Password1");
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign up with email" }).click();

  await expect(page).toHaveURL("/en/auth/register?method=email");
  await expect(page.getByLabel("Email address")).toBeFocused();
  await page.getByLabel("Email address").fill("nadia@loknibo.test");
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign up with mobile number" }).click();

  await expect(page).toHaveURL("/en/auth/register?method=phone");
  await expect(page.getByLabel("Mobile number")).toBeFocused();
  await expect(page.getByLabel("Mobile number")).toHaveValue("01312345678");
  await expect(page.getByLabel("Full name")).toHaveValue("Nadia Rahman");
  await expect(page.getByLabel("Create a password", { exact: true })).toHaveValue("Password1");

  const englishLanguageSwitcher = page.getByRole("combobox", { name: "Switch language" });
  const registerHistoryLength = await page.evaluate(() => history.length);
  await expect(englishLanguageSwitcher).toBeEnabled();
  await selectLanguage(page, "Switch language", "বাংলা");

  await expect(page).toHaveURL("/bn/auth/register?method=phone");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("combobox", { name: "ভাষা পরিবর্তন করুন" })).toBeEnabled();
  await expect(page.getByRole("heading", { name: "আপনার লোকনিবো অ্যাকাউন্ট তৈরি করুন" })).toBeVisible();
  await expect(page.getByLabel("মোবাইল নম্বর")).toHaveValue("01312345678");
  await expect(page.getByLabel("পূর্ণ নাম")).toHaveValue("Nadia Rahman");
  await expect(page.getByLabel("পাসওয়ার্ড তৈরি করুন", { exact: true })).toHaveValue("Password1");
  expect(await page.evaluate(() => history.length)).toBe(registerHistoryLength);
  expect(page.url()).not.toContain("01312345678");
  expect(page.url()).not.toContain("Nadia");
  expect(page.url()).not.toContain("Password1");
  const storedValues = await page.evaluate(() =>
    Object.keys(localStorage).map((key) => localStorage.getItem(key) ?? ""),
  );
  for (const value of storedValues) {
    expect(value).not.toContain("01312345678");
    expect(value).not.toContain("Nadia Rahman");
    expect(value).not.toContain("Password1");
  }
});

test("registers by email and Google through other options", async ({ page }) => {
  await page.goto("/en/auth/register");
  await page.getByLabel("Full name").fill("Nadia Rahman");
  await page.getByLabel("Create a password", { exact: true }).fill("Password1");
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign up with email" }).click();

  await expect(page.getByLabel("Full name")).toHaveValue("Nadia Rahman");
  await expect(page.getByLabel("Create a password", { exact: true })).toHaveValue("Password1");
  await page.getByLabel("Email address").fill("nadia@loknibo.test");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page).toHaveURL(verifyEmailRegisterPattern);
  await verifyCode(page);
  await expect(page).toHaveURL(onboardingUrlPattern);

  await page.goto("/en/auth/register");
  await openOtherOptions(page);
  await page.getByRole("button", { name: "Sign up with Google" }).click();
  await expect(page).toHaveURL(appUrlPattern);
  expect(await page.evaluate((key) => localStorage.getItem(key), preferenceKey)).toBe("google");
});

test("reports phone and email registration collisions", async ({ page }) => {
  await page.goto("/en/auth/register");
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

test("keeps verification state through reload and replaces localized history", async ({ page }) => {
  await page.goto("/en/auth/login");
  await submitPhoneLogin(page);

  await expect(page.locator("strong", { hasText: "+8801712345678" })).toBeVisible();
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Enter the code to finish signing in.",
  );
  await page.reload();
  await expect(page.locator("strong", { hasText: "+8801712345678" })).toBeVisible();
  const verificationHistoryLength = await page.evaluate(() => history.length);
  await selectLanguage(page, "Switch language", "বাংলা");
  await expect(page).toHaveURL(banglaVerifyPhonePattern);
  expect(await page.evaluate(() => history.length)).toBe(verificationHistoryLength);
  await expect(page.locator("strong", { hasText: "+8801712345678" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "আপনার মোবাইল নম্বর যাচাই করুন" })).toBeVisible();
  await page.getByLabel("যাচাই কোড").fill("123456");
  await expect(page).toHaveURL("/bn/seeker");
  await page.goBack();
  await expect(page).toHaveURL("/en/auth/login");
  await expect(page.getByRole("heading", { name: "Sign in to Loknibo" })).toBeVisible();
});

test("shows recovery for direct, new-tab, and legacy verification access", async ({
  context,
  page,
}) => {
  await page.goto("/en/auth/verify?method=email&purpose=login");
  await expect(page.getByRole("heading", { name: "Start again to get a code" })).toBeVisible();
  const recoveryLink = page.getByRole("link", { name: "Back to sign in" });
  await expect(recoveryLink).toHaveAttribute("href", "/en/auth/login?method=email");
  await expect(recoveryLink).toHaveCSS("height", "36px");

  await page.goto("/en/auth/verify-email?email=nadia%40loknibo.test");
  await expect(page).toHaveURL(verifyEmailRegisterPattern);
  await expect(page).not.toHaveURL(piiUrlPattern);
  await expect(page.getByRole("link", { name: "Create an account" })).toHaveAttribute(
    "href",
    "/en/auth/register?method=email",
  );

  await page.goto("/en/auth/login");
  await submitPhoneLogin(page);
  const verificationUrl = page.url();
  const newTab = await context.newPage();
  await newTab.goto(verificationUrl);
  await expect(newTab.getByRole("heading", { name: "Start again to get a code" })).toBeVisible();
  await newTab.close();
});

test("rate-limits code resends and changes method without putting PII in the URL", async ({
  page,
}) => {
  await page.goto("/en/auth/login?method=email");
  await page.getByLabel("Email address").fill("demo@loknibo.test");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(verifyEmailLoginPattern);
  expect(page.url()).not.toContain("demo@");
  expect(page.url()).not.toContain("Password1");

  // Resending is rate-limited: a 2-minute cooldown starts as soon as the code
  // is sent, so the control is disabled and shows a countdown instead.
  const resendButton = page.getByRole("button", { name: resendCountdownPattern });
  await expect(resendButton).toBeVisible();
  await expect(resendButton).toBeDisabled();

  await page.getByRole("link", { name: "Use another email" }).click();
  await expect(page).toHaveURL(emailLoginPattern);
});

for (const phone of [
  "1712345678",
  "01712345678",
  "+8801712345678",
  "+880 1712-345678",
  "০১৭১২৩৪৫৬৭৮",
]) {
  test(`normalizes ${phone} before verification`, async ({ page }) => {
    await page.goto("/en/auth/login");
    await submitPhoneLogin(page, phone);
    await expect(page.locator("strong", { hasText: "+8801712345678" })).toBeVisible();
  });
}

test("does not reset an in-progress login form when another tab changes preference", async ({
  context,
  page,
}) => {
  await page.goto("/en/auth/login");
  await page.getByLabel("Mobile number").fill("1712345678");
  await page.getByLabel("Password", { exact: true }).fill("Password1");

  const otherTab = await context.newPage();
  await otherTab.goto("/en/auth/register");
  await otherTab.evaluate((key) => localStorage.setItem(key, "email"), preferenceKey);

  await expect(page.getByLabel("Mobile number")).toHaveValue("1712345678");
  await expect(page.getByLabel("Password", { exact: true })).toHaveValue("Password1");
  await expect(page.getByLabel("Email address")).toHaveCount(0);
  await otherTab.close();

  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(verifyPhonePattern);
});

test("completes and localizes password reset without changing the email recovery flow", async ({
  page,
}) => {
  await page.goto("/en/auth/forgot-password");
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
      await expect(trigger).toHaveCSS("height", "36px");
    }

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow, path).toBe(false);
  });
}

test("keeps the real verification form usable at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/en/auth/login");
  await submitPhoneLogin(page);

  await expect(page.getByLabel("Verification code")).toBeVisible();
  await expect(page.getByLabel("Verification code")).toBeFocused();
  await expect(page.getByRole("button", { name: "Verify and sign in" })).toBeVisible();
  // Buttons are 40px tall below the sm breakpoint for comfortable touch targets.
  await expect(page.getByRole("button", { name: resendCountdownPattern })).toHaveCSS(
    "height",
    "40px",
  );
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasOverflow).toBe(false);
});

test("keeps the login keyboard order and focus management predictable", async ({ page }) => {
  await page.goto("/en/auth/login?method=email");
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

test("returns an anonymous search to its results after sign-in", async ({ page }) => {
  await page.goto("/en");
  await page.getByLabel("What service do you need?").fill("plumber");
  await page.getByLabel("Where do you need it?").fill("Mirpur");
  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page).toHaveURL(searchLoginPattern);
  await page.getByLabel("Mobile number").fill("01712345678");
  await page.getByLabel("Password", { exact: true }).fill("Password1");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await verifyCode(page);

  await expect(page).toHaveURL(searchResultsPattern);
});
