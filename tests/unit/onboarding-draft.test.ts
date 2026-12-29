import { describe, expect, it } from "vitest";

import {
  clearOnboardingDraft,
  readOnboardingDraft,
  writeOnboardingDraft,
} from "@/features/onboarding/draft-storage";

function createStorage(): Storage {
  const map = new Map<string, string>();

  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => Array.from(map.keys())[index] ?? null,
    removeItem: (key) => map.delete(key),
    setItem: (key, value) => map.set(key, value),
  } satisfies Storage;
}

describe("onboarding draft storage", () => {
  it("returns an empty draft when nothing is stored", () => {
    expect(readOnboardingDraft(createStorage())).toEqual({ mode: null, location: null });
  });

  it("round-trips mode and location", () => {
    const storage = createStorage();
    writeOnboardingDraft(
      { mode: "provider", location: { method: "manual", area: "Mohammadpur" } },
      storage,
    );

    expect(readOnboardingDraft(storage)).toEqual({
      mode: "provider",
      location: { method: "manual", area: "Mohammadpur" },
    });
  });

  it("discards malformed stored data", () => {
    const storage = createStorage();
    storage.setItem("loknibo:onboarding-draft:v1", "{not json");

    expect(readOnboardingDraft(storage)).toEqual({ mode: null, location: null });
    expect(storage.getItem("loknibo:onboarding-draft:v1")).toBeNull();
  });

  it("rejects a stored draft that carries an unexpected field shape", () => {
    const storage = createStorage();
    storage.setItem(
      "loknibo:onboarding-draft:v1",
      JSON.stringify({ mode: "seeker", location: { method: "manual" } }),
    );

    expect(readOnboardingDraft(storage)).toEqual({ mode: null, location: null });
  });

  it("clears the stored draft", () => {
    const storage = createStorage();
    writeOnboardingDraft({ mode: "seeker", location: null }, storage);
    clearOnboardingDraft(storage);

    expect(readOnboardingDraft(storage)).toEqual({ mode: null, location: null });
  });
});
