import { describe, expect, it } from "vitest";

import {
  getAlternatePath,
  getLocaleFromPathname,
  getLocalizedHref,
  getLocalizedPath,
  stripLocalePrefix,
} from "@/i18n/locale-utils";

describe("locale utilities", () => {
  it.each([
    ["/", "en"],
    ["/en", "en"],
    ["/en/jobs", "en"],
    ["/bn", "bn"],
    ["/bn/jobs", "bn"],
    ["/bnish/jobs", "en"],
  ] as const)("resolves %s as %s", (pathname, locale) => {
    expect(getLocaleFromPathname(pathname)).toBe(locale);
  });

  it("uses the preferred locale only when the path has no locale", () => {
    expect(getLocaleFromPathname("/", "bn")).toBe("bn");
    expect(getLocaleFromPathname("/jobs", "bn")).toBe("bn");
    expect(getLocaleFromPathname("/en/jobs", "bn")).toBe("en");
    expect(getLocaleFromPathname("/bn/jobs", "en")).toBe("bn");
  });

  it("removes supported locale prefixes without treating unknown segments as locales", () => {
    expect(stripLocalePrefix("/bn/jobs")).toBe("/jobs");
    expect(stripLocalePrefix("/bn/bn/jobs")).toBe("/jobs");
    expect(stripLocalePrefix("/en/jobs")).toBe("/jobs");
    expect(stripLocalePrefix("/fr/jobs")).toBe("/fr/jobs");
  });

  it("generates exactly one locale prefix", () => {
    expect(getLocalizedPath("/", "en")).toBe("/en");
    expect(getLocalizedPath("/", "bn")).toBe("/bn");
    expect(getLocalizedPath("/jobs", "bn")).toBe("/bn/jobs");
    expect(getLocalizedPath("/bn/jobs", "bn")).toBe("/bn/jobs");
    expect(getLocalizedPath("/bn/bn/jobs", "bn")).toBe("/bn/jobs");
    expect(getLocalizedPath("/en/jobs", "bn")).toBe("/bn/jobs");
    expect(getLocalizedPath("/bn/jobs", "en")).toBe("/en/jobs");
  });

  it("preserves queries and hashes", () => {
    const path = "/bn/jobs?category=plumbing&page=2#filters";

    expect(getLocalizedPath(path, "en")).toBe("/en/jobs?category=plumbing&page=2#filters");
    expect(getAlternatePath(path, "bn")).toBe("/en/jobs?category=plumbing&page=2#filters");
    expect(getLocalizedHref("/jobs/123", "bn", { search: "page=2", hash: "proposal" })).toBe(
      "/bn/jobs/123?page=2#proposal",
    );
  });
});
