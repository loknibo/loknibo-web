import { describe, expect, it } from "vitest";

import {
  type AuthSession,
  isAuthenticated,
  requireAuthenticatedSession,
} from "@/features/auth/authorization";

describe("authentication authorization", () => {
  it("rejects missing sessions", () => {
    expect(isAuthenticated(null)).toBe(false);
    expect(() => requireAuthenticatedSession(null)).toThrow();
  });

  it("returns trusted authenticated sessions", () => {
    const session: AuthSession = {
      user: {
        id: "user-1",
        mode: "seeker",
        verified: true,
        onboarded: true,
      },
    };

    expect(isAuthenticated(session)).toBe(true);
    expect(requireAuthenticatedSession(session)).toBe(session);
  });
});
