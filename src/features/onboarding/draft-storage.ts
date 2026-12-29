import { getBrowserStorage } from "@/lib/browser-storage";

import { onboardingDraftSchema } from "./schemas";
import type { OnboardingDraft } from "./types";

// Versioned so a future draft shape can be introduced without reading stale,
// incompatible data left by an earlier release.
const draftStorageKey = "loknibo:onboarding-draft:v1";

const emptyDraft: OnboardingDraft = { mode: null, location: null };

export function readOnboardingDraft(
  storage: Storage | null = getBrowserStorage(),
): OnboardingDraft {
  if (!storage) {
    return emptyDraft;
  }

  const raw = storage.getItem(draftStorageKey);

  if (!raw) {
    return emptyDraft;
  }

  try {
    const result = onboardingDraftSchema.safeParse(JSON.parse(raw));

    if (result.success) {
      return result.data;
    }
  } catch {
    storage.removeItem(draftStorageKey);
    return emptyDraft;
  }

  storage.removeItem(draftStorageKey);
  return emptyDraft;
}

export function writeOnboardingDraft(
  draft: OnboardingDraft,
  storage: Storage | null = getBrowserStorage(),
): void {
  storage?.setItem(draftStorageKey, JSON.stringify(draft));
}

export function clearOnboardingDraft(storage: Storage | null = getBrowserStorage()): void {
  storage?.removeItem(draftStorageKey);
}
