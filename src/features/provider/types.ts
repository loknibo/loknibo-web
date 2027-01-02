// The provider-workspace domain. No approved backend contract exists in this
// repository yet, so these client-side shapes live behind the unimplemented
// backend boundary in `services/mock-provider-service`. That mock is the single
// place that fabricates representative development data; everything else
// consumes these types, so swapping in the real API only touches that file.
//
// `ProviderIdentity` is the provider's own editable identity (the person or
// business operating on Loknibo). It is deliberately distinct from the
// seeker-facing, read-only `ProviderProfile` in `features/seeker/types`, which
// is what customers see. The two must not be merged: one is authored by the
// provider, the other is a public projection.

export type ProviderType = "individual" | "business";

// Account-level verification. Phone verification reuses the existing account
// phone-verification infrastructure and is the only level wired for the initial
// release. Identity and business verification are future levels: the interface
// may surface them, but nothing here pretends those review processes exist, so
// they stay "unverified" until an approved backend contract drives them.
export type VerificationStatus = "unverified" | "pending" | "verified";

export type ProviderVerification = {
  phone: VerificationStatus;
  identity: VerificationStatus;
  business: VerificationStatus;
};

// The provider's editable identity. Business identity fields (display name, bio,
// experience) are not personal contact data and may be drafted client-side;
// phone/address remain owned by the shared account profile and its privacy
// rules. `onboardingComplete` gates workspace entry the same way the session's
// `onboarded` flag gates the app.
export type ProviderIdentity = {
  providerType: ProviderType;
  displayName: string;
  // Only meaningful for `business`; null for an individual professional.
  businessName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  yearsOfExperience: number | null;
  worksIndividually: boolean;
  teamSize: number | null;
  skills: string[];
  verification: ProviderVerification;
  onboardingComplete: boolean;
  // ISO-8601 timestamps.
  createdAt: string;
  updatedAt: string;
};

// What onboarding collects to create the identity. Professional detail
// (experience, team, skills) is optional, so the provider can enter the
// workspace before completing every field (gig publishing enforces the rest).
export type ProviderOnboardingInput = {
  providerType: ProviderType;
  displayName: string;
  businessName: string | null;
  bio: string | null;
  yearsOfExperience: number | null;
  worksIndividually: boolean;
  teamSize: number | null;
  skills: string[];
};

// A resumable onboarding draft, persisted between visits so progress survives a
// refresh or navigation away. Mirrors the account onboarding draft: only
// non-sensitive business identity is persisted; server-side persistence is a
// documented backend gap.
export type ProviderOnboardingDraft = {
  step: ProviderOnboardingStepId;
  values: Partial<ProviderOnboardingInput>;
};

export type ProviderOnboardingStepId = "identity" | "professional" | "review";

// Fields a provider may edit after onboarding. Verification and timestamps are
// service-owned and never patched from the client.
export type ProviderIdentityPatch = Partial<
  Pick<
    ProviderIdentity,
    | "providerType"
    | "displayName"
    | "businessName"
    | "avatarUrl"
    | "bio"
    | "yearsOfExperience"
    | "worksIndividually"
    | "teamSize"
    | "skills"
  >
>;

export type ProviderService = {
  // Resolves null when the account has not started provider onboarding.
  getIdentity(signal?: AbortSignal): Promise<ProviderIdentity | null>;
  // Creates the identity from completed onboarding and marks it complete.
  completeOnboarding(input: ProviderOnboardingInput): Promise<ProviderIdentity>;
  updateIdentity(patch: ProviderIdentityPatch): Promise<ProviderIdentity>;
};

export type ProviderServiceErrorCode =
  "IDENTITY_EXISTS" | "NOT_FOUND" | "INVALID_INPUT" | "PROVIDER_UNAVAILABLE";

export class ProviderServiceError extends Error {
  readonly code: ProviderServiceErrorCode;

  constructor(code: ProviderServiceErrorCode, message: string) {
    super(message);
    this.name = "ProviderServiceError";
    this.code = code;
  }
}
