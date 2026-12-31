import { describe, expect, it } from "vitest";

import { requireAuthenticatedSession } from "@/features/auth/authorization";
import { parseReturnPath, resolvePostAuthPath, withReturnTo } from "@/features/auth/return-to";

function redirectHref(run: () => void): string | undefined {
  try {
    run();
  } catch (error) {
    return (error as { options?: { href?: string } }).options?.href;
  }

  return undefined;
}

describe("return path", () => {
  it("keeps an in-app path with its query and drops the locale prefix", () => {
    expect(parseReturnPath("/bn/seeker/search?q=plumber&area=Mirpur")).toBe(
      "/seeker/search?q=plumber&area=Mirpur",
    );
  });

  it.each([
    "https://evil.example/seeker",
    "//evil.example/seeker",
    "/\\evil.example",
    "/\t/evil.example",
    "javascript:alert(1)",
    "seeker/search",
    "/en/auth/login",
    "/onboarding?step=mode",
  ])("refuses %s", (value) => {
    expect(parseReturnPath(value)).toBeUndefined();
  });

  it("swaps the default app entry for the saved path and carries it through onboarding", () => {
    const returnTo = "/seeker/search?q=plumber";

    expect(resolvePostAuthPath("/app", returnTo)).toBe(returnTo);
    expect(resolvePostAuthPath("/onboarding", returnTo)).toBe(
      "/onboarding?redirect=%2Fseeker%2Fsearch%3Fq%3Dplumber",
    );
    expect(resolvePostAuthPath("/app", undefined)).toBe("/app");
  });

  it("sends an anonymous visitor to sign-in with the refused URL attached", () => {
    const href = redirectHref(() =>
      requireAuthenticatedSession(null, "en", "/en/seeker/search?q=plumber&area=Mirpur"),
    );

    expect(href).toBe(
      withReturnTo(
        "/en/auth/login?reason=authentication-required",
        "/seeker/search?q=plumber&area=Mirpur",
      ),
    );
  });
});
