import { beforeEach, describe, expect, it } from "vitest";

import {
  localeStorageKey,
  readLocalePreference,
  writeLocalePreference,
} from "@/i18n/locale-preference";

describe("locale preference", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("defaults to and persists English when no preference exists", () => {
    expect(readLocalePreference()).toBe("en");
    expect(localStorage.getItem(localeStorageKey)).toBe("en");
  });

  it("reads and writes supported locales", () => {
    writeLocalePreference("bn");

    expect(readLocalePreference()).toBe("bn");
  });

  it("replaces an unsupported stored value with English", () => {
    localStorage.setItem(localeStorageKey, "fr");

    expect(readLocalePreference()).toBe("en");
    expect(localStorage.getItem(localeStorageKey)).toBe("en");
  });
});
