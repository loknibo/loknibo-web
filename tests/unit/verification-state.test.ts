import { describe, expect, it } from "vitest";

import { readVerificationChallenge } from "@/features/auth/verification-state";

describe("verification history state", () => {
  it("returns a challenge only when the search context matches", () => {
    const challenge = {
      method: "email",
      purpose: "login",
      identifier: "demo@loknibo.test",
    };

    expect(readVerificationChallenge(challenge, "email", "login")).toEqual(challenge);
    expect(readVerificationChallenge(challenge, "phone", "login")).toBeNull();
    expect(readVerificationChallenge(challenge, "email", "register")).toBeNull();
  });

  it.each([
    null,
    {},
    { method: "phone", purpose: "login", identifier: "demo@loknibo.test" },
    { method: "email", purpose: "register", identifier: "01212345678" },
    { method: "google", purpose: "login", identifier: "demo@loknibo.test" },
  ])("rejects invalid or untrusted history state", (state) => {
    expect(readVerificationChallenge(state, "email", "login")).toBeNull();
  });
});
