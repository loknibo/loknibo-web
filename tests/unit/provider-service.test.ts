import { describe, expect, it } from "vitest";

import {
  buildOnboardingInput,
  parseSkills,
  providerIdentityStepSchema,
  providerProfessionalStepSchema,
} from "@/features/provider/schemas";
import {
  createMockProviderService,
  createUnavailableProviderService,
  hasCompletedProviderOnboarding,
} from "@/features/provider/services/mock-provider-service";
import type { ProviderOnboardingInput } from "@/features/provider/types";
import { ProviderServiceError } from "@/features/provider/types";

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

const individualInput: ProviderOnboardingInput = {
  providerType: "individual",
  displayName: "Rahim Ahmed",
  businessName: null,
  bio: "AC and plumbing specialist.",
  yearsOfExperience: 5,
  worksIndividually: true,
  teamSize: null,
  skills: ["AC servicing", "Plumbing"],
};

describe("mock provider service", () => {
  it("has no identity before onboarding", async () => {
    const storage = createStorage();
    const service = createMockProviderService({ delay: 0, storage });

    expect(await service.getIdentity()).toBeNull();
    expect(hasCompletedProviderOnboarding(storage)).toBe(false);
  });

  it("creates and persists a completed identity", async () => {
    const storage = createStorage();
    const service = createMockProviderService({ delay: 0, storage });

    const identity = await service.completeOnboarding(individualInput);

    expect(identity.displayName).toBe("Rahim Ahmed");
    expect(identity.onboardingComplete).toBe(true);
    // Phone verification is a separate account-level step; onboarding never fabricates it.
    expect(identity.verification.phone).toBe("unverified");
    expect(hasCompletedProviderOnboarding(storage)).toBe(true);
    // A fresh service instance reads the same persisted identity (resumable).
    const reopened = createMockProviderService({ delay: 0, storage });
    expect((await reopened.getIdentity())?.displayName).toBe("Rahim Ahmed");
  });

  it("refuses to create a second identity", async () => {
    const storage = createStorage();
    const service = createMockProviderService({ delay: 0, storage });
    await service.completeOnboarding(individualInput);

    await expect(service.completeOnboarding(individualInput)).rejects.toMatchObject({
      code: "IDENTITY_EXISTS",
    });
  });

  it("drops the business name when the type becomes individual", async () => {
    const storage = createStorage();
    const service = createMockProviderService({ delay: 0, storage });
    await service.completeOnboarding({
      ...individualInput,
      providerType: "business",
      businessName: "Ahmed Home Services",
    });

    const updated = await service.updateIdentity({ providerType: "individual" });
    expect(updated.businessName).toBeNull();
  });

  it("clears team size when the provider works individually", async () => {
    const storage = createStorage();
    const service = createMockProviderService({ delay: 0, storage });
    await service.completeOnboarding({ ...individualInput, worksIndividually: false, teamSize: 4 });

    const updated = await service.updateIdentity({ worksIndividually: true });
    expect(updated.teamSize).toBeNull();
  });

  it("rejects updates when no identity exists", async () => {
    const service = createMockProviderService({ delay: 0, storage: createStorage() });

    await expect(service.updateIdentity({ displayName: "X" })).rejects.toBeInstanceOf(
      ProviderServiceError,
    );
  });

  it("stays unavailable in the production build", async () => {
    const service = createUnavailableProviderService();

    expect(await service.getIdentity()).toBeNull();
    await expect(service.completeOnboarding(individualInput)).rejects.toMatchObject({
      code: "PROVIDER_UNAVAILABLE",
    });
  });
});

describe("provider onboarding schemas", () => {
  it("requires a business name only for a business", () => {
    expect(
      providerIdentityStepSchema.safeParse({
        providerType: "individual",
        displayName: "Rahim",
        businessName: "",
        bio: "",
      }).success,
    ).toBe(true);

    const business = providerIdentityStepSchema.safeParse({
      providerType: "business",
      displayName: "Rahim",
      businessName: "",
      bio: "",
    });
    expect(business.success).toBe(false);
  });

  it("parses and de-duplicates comma-separated skills", () => {
    expect(parseSkills("AC servicing, Plumbing , ac servicing,  ")).toEqual([
      "AC servicing",
      "Plumbing",
    ]);
    expect(parseSkills(null)).toEqual([]);
  });

  it("builds a normalized onboarding input from the two steps", () => {
    const identity = providerIdentityStepSchema.parse({
      providerType: "business",
      displayName: "  Ahmed Services  ",
      businessName: " Ahmed Home Services ",
      bio: "",
    });
    const professional = providerProfessionalStepSchema.parse({
      workStyle: "team",
      yearsOfExperience: "6",
      teamSize: "4",
      skills: "Wiring, wiring",
    });

    expect(buildOnboardingInput(identity, professional)).toEqual({
      providerType: "business",
      displayName: "Ahmed Services",
      businessName: "Ahmed Home Services",
      bio: null,
      yearsOfExperience: 6,
      worksIndividually: false,
      teamSize: 4,
      skills: ["Wiring"],
    });
  });
});
