import { describe, expect, it } from "vitest";

import { parseSearch, stringifySearch } from "@/lib/search-params";

describe("search param serialization", () => {
  it("returns an empty string for no params", () => {
    expect(stringifySearch({})).toBe("");
    expect(stringifySearch({ a: undefined, b: null })).toBe("");
  });

  it("parses an empty search string to an empty object", () => {
    expect(parseSearch("")).toEqual({});
    expect(parseSearch("?")).toEqual({});
  });

  it("encodes arrays as repeated keys, not a JSON blob", () => {
    expect(stringifySearch({ category: ["cleaning", "plumbing"] })).toBe(
      "?category=cleaning&category=plumbing",
    );
  });

  it("parses repeated keys back into an array", () => {
    expect(parseSearch("?category=cleaning&category=plumbing")).toEqual({
      category: ["cleaning", "plumbing"],
    });
  });

  it("parses a single occurrence as a scalar, not an array", () => {
    expect(parseSearch("?category=plumbing")).toEqual({ category: "plumbing" });
  });

  it("preserves array order", () => {
    const search = { category: ["painting", "ac-cooling", "cleaning"] };
    expect(parseSearch(stringifySearch(search))).toEqual(search);
  });

  it("round-trips scalar types (string, number, boolean)", () => {
    const search = { q: "fix my sink", rating: 4.5, verified: true };
    expect(parseSearch(stringifySearch(search))).toEqual(search);
  });

  it("keeps JSON-looking strings as strings", () => {
    const search = { q: "123" };
    const parsed = parseSearch(stringifySearch(search));
    expect(parsed.q).toBe("123");
    expect(typeof parsed.q).toBe("string");
  });

  it("round-trips a full search object with scalars and an array together", () => {
    const search = {
      q: "cleaner",
      category: ["cleaning", "plumbing"],
      area: "Lalmatia, Dhaka",
      rating: 4,
      verified: true,
      sort: "rating",
    };
    expect(parseSearch(stringifySearch(search))).toEqual(search);
  });
});
