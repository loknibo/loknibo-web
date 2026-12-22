import { describe, expect, it } from "vitest";

import { createMockAuthService } from "@/features/auth/services/mock-auth-service";

describe("mock auth service", () => {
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
});
