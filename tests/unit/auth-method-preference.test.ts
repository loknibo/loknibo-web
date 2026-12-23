import { renderHook, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  authMethodPreferenceStorageKey,
  readAuthMethodPreference,
  resolvePrimaryLoginMethod,
  useAuthMethodPreference,
  writeAuthMethodPreference,
} from "@/features/auth/auth-method-preference";

describe("auth method preference", () => {
  afterEach(() => localStorage.clear());

  it.each(["phone", "email", "google"] as const)("reads the %s preference", (method) => {
    const storage = createStorage();
    storage.setItem(authMethodPreferenceStorageKey, method);

    expect(readAuthMethodPreference(storage)).toBe(method);
  });

  it("removes an invalid preference", () => {
    const storage = createStorage();
    storage.setItem(authMethodPreferenceStorageKey, "password");

    expect(readAuthMethodPreference(storage)).toBeNull();
    expect(storage.getItem(authMethodPreferenceStorageKey)).toBeNull();
  });

  it("returns null when the preference is missing", () => {
    expect(readAuthMethodPreference(createStorage())).toBeNull();
  });

  it("writes and reads a preference", () => {
    const storage = createStorage();

    writeAuthMethodPreference("email", storage);

    expect(readAuthMethodPreference(storage)).toBe("email");
  });

  it("does not throw when storage reads fail", () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new Error("blocked");
      }),
    } as unknown as Storage;

    expect(readAuthMethodPreference(storage)).toBeNull();
  });

  it("does not throw when storage writes fail", () => {
    const storage = {
      setItem: vi.fn(() => {
        throw new Error("blocked");
      }),
    } as unknown as Storage;

    expect(() => writeAuthMethodPreference("google", storage)).not.toThrow();
  });

  it("resolves an explicit method before the preference", () => {
    expect(resolvePrimaryLoginMethod("email", "phone")).toBe("email");
  });

  it("waits until the preference is hydrated", () => {
    expect(resolvePrimaryLoginMethod(undefined, undefined)).toBeUndefined();
  });

  it("uses the stored preference after hydration", () => {
    expect(resolvePrimaryLoginMethod(undefined, "google")).toBe("google");
  });

  it("defaults to phone when no preference is stored", () => {
    expect(resolvePrimaryLoginMethod(undefined, null)).toBe("phone");
  });

  it("keeps the server render pending until the mounted client reads storage", () => {
    localStorage.setItem(authMethodPreferenceStorageKey, "email");

    expect(renderToString(createElement(PreferenceProbe))).toBe("<span>pending</span>");
  });

  it("snapshots the preference for one mount and reads changes on a future mount", async () => {
    localStorage.setItem(authMethodPreferenceStorageKey, "phone");
    const currentVisit = renderHook(() => useAuthMethodPreference());
    await waitFor(() => expect(currentVisit.result.current).toBe("phone"));

    localStorage.setItem(authMethodPreferenceStorageKey, "email");
    currentVisit.rerender();

    expect(currentVisit.result.current).toBe("phone");
    currentVisit.unmount();

    const futureVisit = renderHook(() => useAuthMethodPreference());
    await waitFor(() => expect(futureVisit.result.current).toBe("email"));
  });
});

function PreferenceProbe() {
  const preference = useAuthMethodPreference();

  return createElement("span", null, preference ?? "pending");
}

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
