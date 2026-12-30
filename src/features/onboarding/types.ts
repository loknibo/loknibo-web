import type { AccountMode } from "@/features/auth/authorization";

export type OnboardingMode = AccountMode;

export type OnboardingStepId = "mode" | "location" | "phone" | "review";

export type OnboardingLocationMethod = "current" | "manual";

// A map-confirmed geographic point, produced either by the browser's
// geolocation ("current") or by a Google Places search selection ("search").
// `address` is the reverse-geocoded / selected formatted address; it may be
// null before geocoding resolves or when the lookup fails.
export type OnboardingGeoPoint = {
  latitude: number;
  longitude: number;
  address: string | null;
  placeId: string | null;
  capturedAt: string;
};

// The real location contract is not defined by an approved SRS yet, so this
// client-side shape is deliberately minimal and lives behind the unimplemented
// backend boundary (see mock-onboarding-service). It must not be treated as the
// canonical server representation.
//
// - "current"/"search" carry coordinates from the Google Maps picker.
// - "manual" is the plain free-text fallback used when the Maps SDK is
//   unavailable (missing key, offline, or load failure).
export type OnboardingLocation =
  | ({ method: "current" } & OnboardingGeoPoint)
  | ({ method: "search" } & OnboardingGeoPoint)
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
