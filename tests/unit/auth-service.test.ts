import { describe, expect, it } from "vitest";

import { createMockAuthService } from "@/features/auth/services/mock-auth-service";

describe("mock auth service", () => {
  it.each([
    "01312345678",
    "01412345678",
    "01512345678",
    "01612345678",
    "01712345678",
    "01812345678",
    "01912345678",
  ])("accepts the supported Bangladeshi phone prefix in %s", async (phone) => {
    const service = createMockAuthService({ delay: 0 });

    await expect(service.requestPhoneLogin({ phone })).resolves.toBeUndefined();
  });

  it.each(["01012345678", "01112345678", "01212345678", "0171234567", "017123456789"])(
    "rejects the unsupported phone number %s",
    async (phone) => {
      const service = createMockAuthService({ delay: 0 });

      await expect(service.requestPhoneLogin({ phone })).rejects.toMatchObject({
        code: "INVALID_CREDENTIALS",
      });
    },
  );

  it("authenticates a phone number only with the expected OTP", async () => {
    const service = createMockAuthService({ delay: 0 });
    const phone = "01712345678";

    await expect(service.verifyPhoneLogin({ phone, code: "000000" })).rejects.toMatchObject({
      code: "INVALID_OR_EXPIRED_CODE",
    });

    await expect(service.verifyPhoneLogin({ phone, code: "123456" })).resolves.toEqual({
      requiresOnboarding: false,
      redirectTo: "/app",
    });
  });

  it("returns an onboarding redirect for a new account", async () => {
    const service = createMockAuthService({ delay: 0 });
    const result = await service.login({
      email: "new@loknibo.test",
      password: "Password1",
    });

    expect(result).toEqual({
      requiresOnboarding: true,
      redirectTo: "/onboarding",
    });
  });

  it("maps known login failures to stable error codes", async () => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.login({
        email: "unverified@loknibo.test",
        password: "Password1",
      }),
    ).rejects.toMatchObject({
      code: "UNVERIFIED_EMAIL",
    });
  });

  it("rejects known registration failures without a success fallback", async () => {
    const service = createMockAuthService({ delay: 0 });
    const validInput = {
      name: "Nadia Rahman",
      email: "existing@loknibo.test",
      password: "Password1",
      confirmPassword: "Password1",
    };

    await expect(service.register(validInput)).rejects.toMatchObject({
      code: "EMAIL_EXISTS",
    });

    await expect(
      service.register({ ...validInput, email: "network@loknibo.test" }),
    ).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    });
  });

  it("handles Google callback scenarios explicitly", async () => {
    const service = createMockAuthService({ delay: 0 });

    await expect(service.completeGoogleCallback({ scenario: "cancelled" })).rejects.toMatchObject({
      code: "AUTH_CANCELLED",
    });

    await expect(service.completeGoogleCallback({ scenario: "failure" })).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    });

    await expect(service.completeGoogleCallback({ scenario: "incomplete" })).resolves.toEqual({
      requiresOnboarding: true,
      redirectTo: "/onboarding",
    });
  });

  it("does not accept an expired reset token", async () => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.resetPassword({
        token: "expired",
        password: "Password1",
        confirmPassword: "Password1",
      }),
    ).rejects.toMatchObject({
      code: "INVALID_OR_EXPIRED_TOKEN",
    });
  });

  it("verifies email only with the expected OTP", async () => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.verifyEmail({
        code: "000000",
        email: "nadia@loknibo.test",
      }),
    ).rejects.toMatchObject({
      code: "INVALID_OR_EXPIRED_CODE",
    });

    await expect(
      service.verifyEmail({
        code: "123456",
        email: "nadia@loknibo.test",
      }),
    ).resolves.toEqual({
      requiresOnboarding: true,
      redirectTo: "/onboarding",
    });
  });

  it("rejects resend requests for malformed email addresses", async () => {
    const service = createMockAuthService({ delay: 0 });

    await expect(service.resendVerification("not-an-email")).rejects.toMatchObject({
      code: "INVALID_CREDENTIALS",
    });
  });
});
