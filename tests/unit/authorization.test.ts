import { describe, expect, it } from "vitest";

import {
  type AccountMode,
  type AuthSession,
  getSupportedModes,
  hasModeAccess,
  isAuthenticated,
  requireAuthenticatedSession,
  requireProviderSession,
  requireSeekerSession,
  workspacePathForMode,
} from "@/features/auth/authorization";

function session(overrides: Partial<AuthSession["user"]> = {}): AuthSession {
  return {
    user: {
      id: "user-1",
      mode: "seeker",
      verified: true,
      onboarded: true,
      ...overrides,
    },
  };
}

// The thrown value from a route guard is a TanStack redirect carrying the
// destination href. Reading it lets the tests assert where a guard sends a user.
function redirectHref(run: () => void): string | undefined {
  try {
    run();
  } catch (error) {
    return (error as { options?: { href?: string } }).options?.href;
  }

  return undefined;
}

describe("authentication authorization", () => {
  it("rejects missing sessions", () => {
    expect(isAuthenticated(null)).toBe(false);
    expect(() => requireAuthenticatedSession(null)).toThrow();
  });

  it("returns trusted authenticated sessions", () => {
    const authenticated = session();

    expect(isAuthenticated(authenticated)).toBe(true);
    expect(requireAuthenticatedSession(authenticated)).toBe(authenticated);
  });
});

describe("account modes", () => {
  it("falls back to the active mode when no supported modes are stored", () => {
    expect(getSupportedModes(session({ mode: "provider" }))).toEqual(["provider"]);
  });

  it("always includes the active mode in the supported set", () => {
    const both: AccountMode[] = ["seeker", "provider"];
    expect(getSupportedModes(session({ mode: "seeker", modes: both }))).toEqual(both);
    expect(getSupportedModes(session({ mode: "provider", modes: ["seeker"] }))).toContain(
      "provider",
    );
  });

  it("reports mode access from the supported set", () => {
    const seekerOnly = session({ mode: "seeker", modes: ["seeker"] });
    expect(hasModeAccess(seekerOnly, "seeker")).toBe(true);
    expect(hasModeAccess(seekerOnly, "provider")).toBe(false);
  });

  it("maps modes to their workspace home", () => {
    expect(workspacePathForMode("seeker")).toBe("/seeker");
    expect(workspacePathForMode("provider")).toBe("/provider");
  });
});

describe("workspace authorization", () => {
  it("sends unauthenticated users to login", () => {
    expect(redirectHref(() => requireSeekerSession(null, "en"))).toContain("/en/auth/login");
  });

  it("sends not-yet-onboarded users to onboarding", () => {
    expect(redirectHref(() => requireSeekerSession(session({ onboarded: false }), "en"))).toBe(
      "/en/onboarding",
    );
  });

  it("allows a seeker-mode account into the seeker workspace", () => {
    const authenticated = session({ mode: "seeker", modes: ["seeker", "provider"] });
    expect(requireSeekerSession(authenticated, "en")).toBe(authenticated);
  });

  it("keeps a provider-mode account out of the seeker workspace", () => {
    const authenticated = session({ mode: "provider", modes: ["seeker", "provider"] });
    expect(redirectHref(() => requireSeekerSession(authenticated, "en"))).toBe("/en/provider");
  });

  it("keeps a seeker-mode account out of the provider workspace", () => {
    const authenticated = session({ mode: "seeker", modes: ["seeker", "provider"] });
    expect(redirectHref(() => requireProviderSession(authenticated, "en"))).toBe("/en/seeker");
  });

  it("allows a provider-mode account into the provider workspace", () => {
    const authenticated = session({ mode: "provider", modes: ["seeker", "provider"] });
    expect(requireProviderSession(authenticated, "en")).toBe(authenticated);
  });
});
