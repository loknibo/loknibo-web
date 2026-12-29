import { beforeEach, describe, expect, it } from "vitest";

import type { AuthSession } from "@/features/auth/authorization";
import {
  createMockOnboardingService,
  createUnavailableOnboardingService,
  OnboardingServiceError,
} from "@/features/onboarding/services/mock-onboarding-service";

const sessionKey = "loknibo:mock-auth-session";

function seedSession(onboarded = false) {
  const session: AuthSession = {
    user: { id: "mock-user-1", mode: "seeker", verified: true, onboarded },
  };
  window.localStorage.setItem(sessionKey, JSON.stringify(session));
}

function storedOnboarded(): boolean | undefined {
  const raw = window.localStorage.getItem(sessionKey);
  return raw ? JSON.parse(raw).user.onboarded : undefined;
}

describe("mock onboarding service", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("marks the session onboarded and redirects to the app on success", async () => {
    seedSession();
    const service = createMockOnboardingService({ delay: 0 });

    const result = await service.complete({ mode: "seeker", location: null, phone: null });

    expect(result).toEqual({ redirectTo: "/app" });
    expect(storedOnboarded()).toBe(true);
  });

  it("accepts a skipped location and phone", async () => {
    seedSession();
    const service = createMockOnboardingService({ delay: 0 });

    await expect(
      service.complete({ mode: "provider", location: null, phone: null }),
    ).resolves.toEqual({ redirectTo: "/app" });
  });

  it("rejects a mobile number already in use", async () => {
    seedSession();
    const service = createMockOnboardingService({ delay: 0 });

    await expect(
      service.complete({ mode: "seeker", location: null, phone: "01712345678" }),
    ).rejects.toMatchObject({ code: "DUPLICATE_PHONE" });
    expect(storedOnboarded()).toBe(false);
  });

  it("surfaces a network failure for the designated number", async () => {
    seedSession();
    const service = createMockOnboardingService({ delay: 0 });

    await expect(
      service.complete({ mode: "seeker", location: null, phone: "01912345678" }),
    ).rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });

  it("rejects completion when no session exists", async () => {
    const service = createMockOnboardingService({ delay: 0 });

    await expect(
      service.complete({ mode: "seeker", location: null, phone: null }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("is unavailable in the production boundary", async () => {
    const service = createUnavailableOnboardingService();

    await expect(
      service.complete({ mode: "seeker", location: null, phone: null }),
    ).rejects.toBeInstanceOf(OnboardingServiceError);
  });
});
