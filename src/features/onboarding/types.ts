import type { AccountMode } from "@/features/auth/authorization";

export type OnboardingMode = AccountMode;

export type OnboardingStepId = "mode" | "location" | "phone" | "review";

export type OnboardingLocationMethod = "current" | "manual";

// The real location contract is not defined by an approved SRS yet, so this
// client-side shape is deliberately minimal and lives behind the unimplemented
// backend boundary (see mock-onboarding-service). It must not be treated as the
// canonical server representation.
export type OnboardingLocation =
  | {
      method: "current";
      latitude: number;
      longitude: number;
      capturedAt: string;
    }
  | {
      method: "manual";
      area: string;
    };

// Persisted to local storage between visits. Phone is intentionally excluded:
// it is personal data kept in memory only for the life of the flow.
export type OnboardingDraft = {
  mode: OnboardingMode | null;
  location: OnboardingLocation | null;
};

export type OnboardingCompleteInput = {
  mode: OnboardingMode;
  location: OnboardingLocation | null;
  phone: string | null;
};

export type OnboardingCompleteResult = {
  redirectTo: "/app";
};

export type OnboardingService = {
  complete(input: OnboardingCompleteInput): Promise<OnboardingCompleteResult>;
};
