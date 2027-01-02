import { z } from "zod";

import { getBrowserStorage } from "@/lib/browser-storage";

import type { ProviderIdentityStepValues, ProviderProfessionalStepValues } from "./schemas";
import type { ProviderOnboardingStepId } from "./types";

// Resumable provider onboarding draft. Mirrors the account onboarding draft:
// only non-sensitive business identity is persisted to local storage so
// progress survives a refresh or navigation away. Versioned so a future shape
// can be introduced without reading stale data. Real server-side persistence is
// a documented backend gap.
const draftStorageKey = "loknibo:provider-onboarding-draft:v1";

export type ProviderOnboardingDraft = {
  step: ProviderOnboardingStepId;
  identity: ProviderIdentityStepValues | null;
  professional: ProviderProfessionalStepValues | null;
};

const emptyDraft: ProviderOnboardingDraft = {
  step: "identity",
  identity: null,
  professional: null,
};

const draftSchema = z.object({
  step: z.enum(["identity", "professional", "review"]),
  identity: z
    .object({
      providerType: z.enum(["individual", "business"]),
      displayName: z.string(),
      businessName: z.string().optional(),
      bio: z.string().optional(),
    })
    .nullable(),
  professional: z
    .object({
      workStyle: z.enum(["solo", "team"]),
      yearsOfExperience: z.string().optional(),
      teamSize: z.string().optional(),
      skills: z.string().optional(),
    })
    .nullable(),
});

export function readProviderOnboardingDraft(
  storage: Storage | null = getBrowserStorage(),
): ProviderOnboardingDraft {
  if (!storage) {
    return emptyDraft;
  }

  const raw = storage.getItem(draftStorageKey);
  if (!raw) {
    return emptyDraft;
  }

  try {
    const result = draftSchema.safeParse(JSON.parse(raw));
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

export function writeProviderOnboardingDraft(
  draft: ProviderOnboardingDraft,
  storage: Storage | null = getBrowserStorage(),
): void {
  storage?.setItem(draftStorageKey, JSON.stringify(draft));
}

export function clearProviderOnboardingDraft(storage: Storage | null = getBrowserStorage()): void {
  storage?.removeItem(draftStorageKey);
}
