import { z } from "zod";

import { getBrowserStorage } from "@/lib/browser-storage";

import type {
  ProviderIdentity,
  ProviderIdentityPatch,
  ProviderOnboardingInput,
  ProviderService,
} from "../types";
import { ProviderServiceError } from "../types";

// Development-only stand-in for the provider endpoints. Unlike the personal
// profile mock, the provider identity is a business-facing identity (display
// name, bio, experience) with no personal contact data, so it is persisted to
// local storage under a versioned key to make onboarding resumable across a
// refresh. Real server-side persistence and phone-verification binding are
// documented backend gaps. The real contract replaces this file wholesale;
// nothing else in the feature fabricates data.
const identityStorageKey = "loknibo:provider-identity:v1";

const verificationStatusSchema = z.enum(["unverified", "pending", "verified"]);

const providerIdentitySchema = z.object({
  providerType: z.enum(["individual", "business"]),
  displayName: z.string(),
  businessName: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  bio: z.string().nullable(),
  yearsOfExperience: z.number().nullable(),
  worksIndividually: z.boolean(),
  teamSize: z.number().nullable(),
  skills: z.array(z.string()),
  verification: z.object({
    phone: verificationStatusSchema,
    identity: verificationStatusSchema,
    business: verificationStatusSchema,
  }),
  onboardingComplete: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

function readStoredIdentity(storage: Storage | null): ProviderIdentity | null {
  if (!storage) {
    return null;
  }

  const raw = storage.getItem(identityStorageKey);
  if (!raw) {
    return null;
  }

  try {
    const result = providerIdentitySchema.safeParse(JSON.parse(raw));
    if (result.success) {
      return result.data;
    }
  } catch {
    storage.removeItem(identityStorageKey);
    return null;
  }

  storage.removeItem(identityStorageKey);
  return null;
}

function writeStoredIdentity(storage: Storage | null, identity: ProviderIdentity): void {
  storage?.setItem(identityStorageKey, JSON.stringify(identity));
}

// Synchronous signal for the route guard: whether this account has completed
// provider onboarding. Route guards run on the trusted boundary with the real
// backend; here it reads the same local store the mock writes.
export function hasCompletedProviderOnboarding(
  storage: Storage | null = getBrowserStorage(),
): boolean {
  return readStoredIdentity(storage)?.onboardingComplete ?? false;
}

type MockProviderServiceOptions = {
  delay?: number;
  storage?: Storage | null;
};

export function createMockProviderService({
  delay = 500,
  storage = getBrowserStorage(),
}: MockProviderServiceOptions = {}): ProviderService {
  const wait = () => new Promise((resolve) => setTimeout(resolve, delay));

  return {
    async getIdentity() {
      await wait();
      return readStoredIdentity(storage);
    },

    async completeOnboarding(input: ProviderOnboardingInput) {
      await wait();

      if (readStoredIdentity(storage)) {
        throw new ProviderServiceError(
          "IDENTITY_EXISTS",
          "A provider identity already exists for this account.",
        );
      }

      if (input.displayName.trim().length < 2) {
        throw new ProviderServiceError("INVALID_INPUT", "A display name is required.");
      }

      const now = new Date().toISOString();
      const identity: ProviderIdentity = {
        providerType: input.providerType,
        displayName: input.displayName.trim(),
        businessName: input.providerType === "business" ? input.businessName : null,
        avatarUrl: null,
        bio: input.bio,
        yearsOfExperience: input.yearsOfExperience,
        worksIndividually: input.worksIndividually,
        teamSize: input.worksIndividually ? null : input.teamSize,
        skills: input.skills,
        // Phone verification is a separate, account-level step the provider must
        // complete before publishing a gig; onboarding never fabricates it.
        verification: { phone: "unverified", identity: "unverified", business: "unverified" },
        onboardingComplete: true,
        createdAt: now,
        updatedAt: now,
      };
      writeStoredIdentity(storage, identity);

      return identity;
    },

    async updateIdentity(patch: ProviderIdentityPatch) {
      await wait();
      const current = readStoredIdentity(storage);

      if (!current) {
        throw new ProviderServiceError("NOT_FOUND", "No provider identity to update.");
      }

      const next: ProviderIdentity = {
        ...current,
        ...patch,
        // Keep business name coherent with the (possibly changed) provider type.
        businessName:
          (patch.providerType ?? current.providerType) === "business"
            ? (patch.businessName ?? current.businessName)
            : null,
        teamSize:
          (patch.worksIndividually ?? current.worksIndividually)
            ? null
            : (patch.teamSize ?? current.teamSize),
        updatedAt: new Date().toISOString(),
      };
      writeStoredIdentity(storage, next);

      return next;
    },
  };
}

export function createUnavailableProviderService(): ProviderService {
  const unavailable = (): Promise<never> =>
    Promise.reject(
      new ProviderServiceError(
        "PROVIDER_UNAVAILABLE",
        "Provider data is not configured for production.",
      ),
    );

  return {
    getIdentity: () => Promise.resolve(null),
    completeOnboarding: unavailable,
    updateIdentity: unavailable,
  };
}

export const providerService: ProviderService = import.meta.env.PROD
  ? createUnavailableProviderService()
  : createMockProviderService();
