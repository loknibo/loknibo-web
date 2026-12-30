import type { SearchParser, SearchSerializer } from "@tanstack/react-router";

// Custom URL search (de)serialization for the router.
//
// It matches TanStack Router's default JSON-based behavior for scalar values
// (so `q`, enums, numbers, and booleans round-trip identically) but encodes
// arrays as repeated keys instead of a JSON blob. That turns the search page's
// category filter from the opaque `?category=%5B%22cleaning%22%2C%22plumbing%22%5D`
// into the shareable, human-readable `?category=cleaning&category=plumbing`.
//
// `category` is the only array-valued URL param in the app, so this stays
// compatible with every other route (all of whose params are scalars).

// Encodes one scalar the way TanStack's default does: plain strings pass through
// untouched, while strings that happen to be valid JSON (e.g. "123", "true") are
// quoted so they decode back to strings rather than numbers/booleans. Numbers,
// booleans, and objects are JSON-serialized.
function encodeValue(value: unknown): string {
  if (typeof value === "string") {
    try {
      JSON.parse(value);
      return JSON.stringify(value);
    } catch {
      return value;
    }
  }
  return JSON.stringify(value);
}

// Reverses `encodeValue`: JSON-parse when possible, otherwise keep the raw
// string. Mirrors TanStack's default parser.
function decodeValue(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export const stringifySearch: SearchSerializer = (search) => {
  const params = new URLSearchParams();

  for (const key of Object.keys(search)) {
    const value = search[key];
    if (value === undefined || value === null) {
      continue;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        params.append(key, encodeValue(item));
      }
    } else {
      params.append(key, encodeValue(value));
    }
  }

  const query = params.toString();
  return query ? `?${query}` : "";
};

export const parseSearch: SearchParser = (searchStr) => {
  const query = searchStr.startsWith("?") ? searchStr.slice(1) : searchStr;
  const params = new URLSearchParams(query);
  const result: Record<string, unknown> = {};

  // A key that appears more than once becomes an array; a single occurrence
  // stays a scalar. Validators (zod) coerce a lone value into a one-item list
  // where a route expects an array, so shared and hand-edited URLs stay robust.
  for (const key of new Set(params.keys())) {
    const values = params.getAll(key);
    result[key] = values.length > 1 ? values.map(decodeValue) : decodeValue(values[0] ?? "");
  }

  return result;
};
