import { describe, expect, it } from "vitest";

import { verificationChallengeSchema } from "@/features/auth/schemas";
import {
  createMockAuthService,
  createUnavailableAuthService,
  setActiveSessionMode,
} from "@/features/auth/services/mock-auth-service";

const validPassword = "Password1";
const validCode = "123456";

describe("mock auth service", () => {
  it.each(["01312345678", "01412345678", "01512345678", "01612345678"])(
    "accepts a new Bangladeshi phone prefix in %s",
    async (phone) => {
      const service = createMockAuthService({ delay: 0 });

      await expect(
        service.register({
          method: "phone",
          name: "Nadia Rahman",
          identifier: phone,
          password: validPassword,
        }),
      ).resolves.toEqual({
        method: "phone",
        purpose: "register",
        identifier: phone,
      });
    },
  );

  it.each(["01012345678", "01112345678", "01212345678", "0171234567", "017123456789"])(
    "rejects the unsupported phone number %s",
    async (phone) => {
      const service = createMockAuthService({ delay: 0 });

      await expect(
        service.startPasswordLogin({
          method: "phone",
          identifier: phone,
          password: validPassword,
        }),
      ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
    },
  );

  it.each(["01712345678", "01812345678"])("starts phone login for %s", async (phone) => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.startPasswordLogin({
        method: "phone",
        identifier: phone,
        password: "any non-empty password",
      }),
    ).resolves.toEqual({ method: "phone", purpose: "login", identifier: phone });
  });

  it.each(["1712345678", "01712345678", "+8801712345678", "+880 1712-345678", "০১৭১২৩৪৫৬৭৮"])(
    "normalizes the phone login challenge from %s",
    async (phone) => {
      const service = createMockAuthService({ delay: 0 });

      await expect(
        service.startPasswordLogin({
          method: "phone",
          identifier: phone,
          password: validPassword,
        }),
      ).resolves.toEqual({
        method: "phone",
        purpose: "login",
        identifier: "01712345678",
      });
    },
  );

  it("handles phone login failures", async () => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.startPasswordLogin({
        method: "phone",
        identifier: "01912345678",
        password: validPassword,
      }),
    ).rejects.toMatchObject({ code: "NETWORK_ERROR" });
    await expect(
      service.startPasswordLogin({
        method: "phone",
        identifier: "01612345678",
        password: validPassword,
      }),
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
  });

  it.each(["demo@loknibo.test", "new@loknibo.test"])("starts email login for %s", async (email) => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.startPasswordLogin({
        method: "email",
        identifier: email,
        password: "any non-empty password",
      }),
    ).resolves.toEqual({ method: "email", purpose: "login", identifier: email });
  });

  it("handles email login failures", async () => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.startPasswordLogin({
        method: "email",
        identifier: "network@loknibo.test",
        password: validPassword,
      }),
    ).rejects.toMatchObject({ code: "NETWORK_ERROR" });
    await expect(
      service.startPasswordLogin({
        method: "email",
        identifier: "other@loknibo.test",
        password: validPassword,
      }),
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
  });

  it("does not create a session before verification succeeds", async () => {
    const service = createMockAuthService({ delay: 0, storage: createStorage() });
    const challenge = await service.startPasswordLogin({
      method: "email",
      identifier: "demo@loknibo.test",
      password: validPassword,
    });

    expect(service.getStoredSession()).toBeNull();

    await service.verifyCode({ ...challenge, code: validCode });

    expect(service.getStoredSession()).toMatchObject({
      user: { id: "mock-user-1", mode: "seeker", verified: true, onboarded: true },
    });
  });

  it("attaches the registered name and phone identifier to the current identity", async () => {
    const service = createMockAuthService({ delay: 0, storage: createStorage() });
    const challenge = await service.register({
      method: "phone",
      name: "Nadia Rahman",
      identifier: "01512345678",
      password: validPassword,
    });

    await service.verifyCode({ ...challenge, code: validCode });

    expect(service.getCurrentIdentity()).toEqual({
      name: "Nadia Rahman",
      identifier: "01512345678",
    });
  });

  it("falls back to a default display name for a login session", async () => {
    const service = createMockAuthService({ delay: 0, storage: createStorage() });
    const challenge = await service.startPasswordLogin({
      method: "phone",
      identifier: "01712345678",
      password: validPassword,
    });

    await service.verifyCode({ ...challenge, code: validCode });

    const identity = service.getCurrentIdentity();
    expect(identity?.name).toBeTruthy();
    expect(identity?.identifier).toBe("01712345678");
  });

  it("never writes the display name or identifier to storage", async () => {
    const storage = createStorage();
    const service = createMockAuthService({ delay: 0, storage });
    const challenge = await service.register({
      method: "email",
      name: "Nadia Rahman",
      identifier: "nadia@loknibo.test",
      password: validPassword,
    });
    await service.verifyCode({ ...challenge, code: validCode });

    const storedValues = Array.from({ length: storage.length }, (_, index) =>
      storage.getItem(storage.key(index) ?? ""),
    );
    for (const value of storedValues) {
      expect(value).not.toContain("Nadia Rahman");
      expect(value).not.toContain("nadia@loknibo.test");
    }
  });

  it("has no current identity before sign-in or after a fresh reload", async () => {
    const storage = createStorage();
    const service = createMockAuthService({ delay: 0, storage });
    expect(service.getCurrentIdentity()).toBeNull();

    const challenge = await service.register({
      method: "email",
      name: "Nadia Rahman",
      identifier: "nadia@loknibo.test",
      password: validPassword,
    });
    await service.verifyCode({ ...challenge, code: validCode });
    expect(service.getCurrentIdentity()).not.toBeNull();

    // A fresh instance (as a full page reload would create) still finds the
    // session in storage, but the in-memory-only identity does not survive.
    const reloadedService = createMockAuthService({ delay: 0, storage });
    expect(reloadedService.getStoredSession()).not.toBeNull();
    expect(reloadedService.getCurrentIdentity()).toBeNull();
  });

  it("clears the current identity on logout", async () => {
    const service = createMockAuthService({ delay: 0, storage: createStorage() });
    const challenge = await service.startPasswordLogin({
      method: "email",
      identifier: "demo@loknibo.test",
      password: validPassword,
    });
    await service.verifyCode({ ...challenge, code: validCode });
    expect(service.getCurrentIdentity()).not.toBeNull();

    await service.logout();

    expect(service.getCurrentIdentity()).toBeNull();
  });

  it("clears the stored session on logout", async () => {
    const service = createMockAuthService({ delay: 0, storage: createStorage() });
    const challenge = await service.startPasswordLogin({
      method: "email",
      identifier: "demo@loknibo.test",
      password: validPassword,
    });
    await service.verifyCode({ ...challenge, code: validCode });

    expect(service.getStoredSession()).not.toBeNull();

    await service.logout();

    expect(service.getStoredSession()).toBeNull();
  });

  it("logs out safely when no session exists", async () => {
    const service = createMockAuthService({ delay: 0, storage: createStorage() });

    await expect(service.logout()).resolves.toBeUndefined();
    expect(service.getStoredSession()).toBeNull();
  });

  it("does not create a session after a wrong verification code", async () => {
    const service = createMockAuthService({ delay: 0, storage: createStorage() });
    const challenge = await service.startPasswordLogin({
      method: "phone",
      identifier: "01712345678",
      password: validPassword,
    });

    await expect(service.verifyCode({ ...challenge, code: "000000" })).rejects.toMatchObject({
      code: "INVALID_OR_EXPIRED_CODE",
    });
    expect(service.getStoredSession()).toBeNull();
  });

  it("rejects a wrong or malformed verification code", async () => {
    const service = createMockAuthService({ delay: 0 });
    const challenge = {
      method: "phone",
      purpose: "login",
      identifier: "01712345678",
    } as const;

    await expect(service.verifyCode({ ...challenge, code: "000000" })).rejects.toMatchObject({
      code: "INVALID_OR_EXPIRED_CODE",
    });
    await expect(
      service.verifyCode({ method: "phone", purpose: "login", identifier: "bad", code: validCode }),
    ).rejects.toMatchObject({ code: "INVALID_OR_EXPIRED_CODE" });
  });

  it.each([
    ["login", "01712345678", "/app"],
    ["login", "01812345678", "/onboarding"],
    ["login", "demo@loknibo.test", "/app"],
    ["login", "new@loknibo.test", "/onboarding"],
    ["register", "01512345678", "/onboarding"],
    ["register", "nadia@loknibo.test", "/onboarding"],
  ] as const)("redirects %s for %s to %s", async (purpose, identifier, redirectTo) => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.verifyCode({
        method: identifier.includes("@") ? "email" : "phone",
        purpose,
        identifier,
        code: validCode,
      }),
    ).resolves.toEqual({
      requiresOnboarding: redirectTo === "/onboarding",
      redirectTo,
    });
  });

  it("maps registration fixture failures", async () => {
    const service = createMockAuthService({ delay: 0 });
    const validInput = {
      method: "email" as const,
      name: "Nadia Rahman",
      identifier: "existing@loknibo.test",
      password: validPassword,
    };

    await expect(service.register(validInput)).rejects.toMatchObject({ code: "EMAIL_EXISTS" });
    await expect(
      service.register({ ...validInput, identifier: "network@loknibo.test" }),
    ).rejects.toMatchObject({ code: "NETWORK_ERROR" });
    await expect(
      service.register({
        method: "phone",
        name: "Nadia Rahman",
        identifier: "01712345678",
        password: validPassword,
      }),
    ).rejects.toMatchObject({ code: "PHONE_EXISTS" });
    await expect(
      service.register({
        method: "phone",
        name: "Nadia Rahman",
        identifier: "01912345678",
        password: validPassword,
      }),
    ).rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });

  it("validates resend challenges", async () => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.resendCode({
        method: "email",
        purpose: "login",
        identifier: "demo@loknibo.test",
      }),
    ).resolves.toBeUndefined();
    await expect(
      service.resendCode({
        method: "phone",
        purpose: "login",
        identifier: "invalid",
      }),
    ).rejects.toMatchObject({ code: "INVALID_OR_EXPIRED_CODE" });
  });

  it("handles Google callback scenarios explicitly", async () => {
    const service = createMockAuthService({ delay: 0, storage: createStorage() });

    await expect(service.completeGoogleCallback({ scenario: "cancelled" })).rejects.toMatchObject({
      code: "AUTH_CANCELLED",
    });
    expect(service.getStoredSession()).toBeNull();
    await expect(service.completeGoogleCallback({ scenario: "failure" })).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    });
    await expect(service.completeGoogleCallback({ scenario: "incomplete" })).resolves.toEqual({
      requiresOnboarding: true,
      redirectTo: "/onboarding",
    });
    expect(service.getCurrentIdentity()?.identifier).toBe("demo.account@gmail.com");
  });

  it("does not accept an expired reset token", async () => {
    const service = createMockAuthService({ delay: 0 });

    await expect(
      service.resetPassword({
        token: "expired",
        password: validPassword,
        confirmPassword: validPassword,
      }),
    ).rejects.toMatchObject({
      code: "INVALID_OR_EXPIRED_TOKEN",
    });
  });

  it("rejects every unavailable production operation", async () => {
    const service = createUnavailableAuthService();
    const challenge = {
      method: "phone",
      purpose: "login",
      identifier: "01712345678",
    } as const;
    const operations = [
      service.startPasswordLogin({
        method: "phone",
        identifier: challenge.identifier,
        password: validPassword,
      }),
      service.register({
        method: "email",
        name: "Nadia Rahman",
        identifier: "nadia@loknibo.test",
        password: validPassword,
      }),
      service.verifyCode({ ...challenge, code: validCode }),
      service.resendCode(challenge),
      service.requestPasswordReset({ email: "nadia@loknibo.test" }),
      service.resetPassword({
        token: "token",
        password: validPassword,
        confirmPassword: validPassword,
      }),
      service.completeGoogleCallback({ scenario: "success" }),
    ];

    await Promise.all(
      operations.map((operation) =>
        expect(operation).rejects.toMatchObject({ code: "MOCK_AUTH_UNAVAILABLE" }),
      ),
    );
    await expect(service.logout()).resolves.toBeUndefined();
    expect(service.getStoredSession()).toBeNull();
    expect(service.getCurrentIdentity()).toBeNull();
  });
});

describe("active mode switching", () => {
  async function signedInStorage() {
    const storage = createStorage();
    const service = createMockAuthService({ delay: 0, storage });
    const challenge = await service.register({
      method: "email",
      name: "Nadia Rahman",
      identifier: "nadia@loknibo.test",
      password: validPassword,
    });
    await service.verifyCode({ ...challenge, code: validCode });
    return storage;
  }

  it("switches the active mode while preserving supported modes", async () => {
    const storage = await signedInStorage();

    const updated = setActiveSessionMode("provider", storage);

    expect(updated?.user.mode).toBe("provider");
    expect(updated?.user.modes).toEqual(["seeker", "provider"]);
    // The change is persisted for the next guard to read.
    expect(createMockAuthService({ delay: 0, storage }).getStoredSession()?.user.mode).toBe(
      "provider",
    );
  });

  it("refuses to switch into an unsupported mode", () => {
    const storage = createStorage();
    storage.setItem(
      "loknibo:mock-auth-session",
      JSON.stringify({
        user: { id: "u", mode: "seeker", modes: ["seeker"], verified: true, onboarded: true },
      }),
    );

    const result = setActiveSessionMode("provider", storage);

    expect(result?.user.mode).toBe("seeker");
  });

  it("returns null when there is no session", () => {
    expect(setActiveSessionMode("provider", createStorage())).toBeNull();
  });
});

describe("verification challenge schema", () => {
  it.each([
    { method: "phone", purpose: "login", identifier: "nadia@loknibo.test" },
    { method: "email", purpose: "register", identifier: "01712345678" },
    { method: "phone", purpose: "login", identifier: "01212345678" },
  ])("rejects a mismatched method and identifier", (challenge) => {
    expect(verificationChallengeSchema.safeParse(challenge).success).toBe(false);
  });
});

function createStorage(): Storage {
  const values = new Map<string, string>();

  return {
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => Array.from(values.keys())[index] ?? null,
    get length() {
      return values.size;
    },
    removeItem: (key) => values.delete(key),
    setItem: (key, value) => values.set(key, value),
  };
}
