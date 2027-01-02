import { z } from "zod";

import type { ProviderIdentity, ProviderIdentityPatch, ProviderOnboardingInput } from "./types";

const experienceYearsPattern = /^\d{1,2}$/;
const teamSizePattern = /^\d{1,3}$/;

// Validation messages are keys resolved through the shared `validation` i18n
// namespace (see `useValidationErrorMessage`). Keep new keys registered there
// and in both locale bundles.

export const providerTypeSchema = z.enum(["individual", "business"], {
  message: "providerTypeRequired",
});

// The identity step. `businessName` is required only for a business; a
// superRefine keeps that rule in one place rather than in the UI.
export const providerIdentityStepSchema = z
  .object({
    providerType: providerTypeSchema,
    // biome-ignore lint/security/noSecrets: validation message keys, not credentials.
    displayName: z.string().trim().min(2, "displayNameTooShort").max(80, "displayNameTooLong"),
    businessName: z.string().trim().max(120, "businessNameTooLong").optional().or(z.literal("")),
    bio: z.string().trim().max(600, "bioTooLong").optional().or(z.literal("")),
  })
  .superRefine((values, ctx) => {
    if (values.providerType === "business" && !values.businessName?.trim()) {
      ctx.addIssue({
        code: "custom",
        message: "businessNameRequired",
        path: ["businessName"],
      });
    }
  });

export const providerWorkStyleSchema = z.enum(["solo", "team"], {
  message: "workStyleRequired",
});

// The professional step is optional detail. Numbers arrive as strings from the
// inputs; empty strings are allowed and normalized to null by `buildOnboardingInput`.
export const providerProfessionalStepSchema = z
  .object({
    workStyle: providerWorkStyleSchema,
    yearsOfExperience: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || experienceYearsPattern.test(value), "experienceRange"),
    teamSize: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || teamSizePattern.test(value), "teamSizeRange"),
    skills: z.string().trim().max(240, "skillsTooLong").optional().or(z.literal("")),
  })
  .superRefine((values, ctx) => {
    if (values.workStyle === "team" && values.teamSize && Number(values.teamSize) < 2) {
      ctx.addIssue({ code: "custom", message: "teamSizeRange", path: ["teamSize"] });
    }
  });

export type ProviderIdentityStepValues = z.infer<typeof providerIdentityStepSchema>;
export type ProviderProfessionalStepValues = z.infer<typeof providerProfessionalStepSchema>;

// Parses the free-text skills field into a normalized, de-duplicated list.
export function parseSkills(raw: string | undefined | null): string[] {
  if (!raw) {
    return [];
  }

  const seen = new Set<string>();
  const skills: string[] = [];
  for (const part of raw.split(",")) {
    const skill = part.trim();
    const key = skill.toLowerCase();
    if (skill && !seen.has(key)) {
      seen.add(key);
      skills.push(skill);
    }
  }

  return skills.slice(0, 20);
}

// Combines the two onboarding steps into the service input, normalizing empty
// optional fields to null.
export function buildOnboardingInput(
  identity: ProviderIdentityStepValues,
  professional: ProviderProfessionalStepValues,
): ProviderOnboardingInput {
  const worksIndividually = professional.workStyle === "solo";

  return {
    providerType: identity.providerType,
    displayName: identity.displayName.trim(),
    businessName:
      identity.providerType === "business" ? (identity.businessName?.trim() ?? null) || null : null,
    bio: identity.bio?.trim() ? identity.bio.trim() : null,
    yearsOfExperience: professional.yearsOfExperience
      ? Number(professional.yearsOfExperience)
      : null,
    worksIndividually,
    teamSize: !worksIndividually && professional.teamSize ? Number(professional.teamSize) : null,
    skills: parseSkills(professional.skills),
  };
}

// The profile edit form validates every identity field at once. Rules mirror
// the onboarding steps so a value accepted at onboarding stays valid on edit.
export const providerProfileFormSchema = z
  .object({
    providerType: providerTypeSchema,
    // biome-ignore lint/security/noSecrets: validation message keys, not credentials.
    displayName: z.string().trim().min(2, "displayNameTooShort").max(80, "displayNameTooLong"),
    businessName: z.string().trim().max(120, "businessNameTooLong").optional().or(z.literal("")),
    bio: z.string().trim().max(600, "bioTooLong").optional().or(z.literal("")),
    workStyle: providerWorkStyleSchema,
    yearsOfExperience: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || experienceYearsPattern.test(value), "experienceRange"),
    teamSize: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || teamSizePattern.test(value), "teamSizeRange"),
    skills: z.string().trim().max(240, "skillsTooLong").optional().or(z.literal("")),
  })
  .superRefine((values, ctx) => {
    if (values.providerType === "business" && !values.businessName?.trim()) {
      ctx.addIssue({ code: "custom", message: "businessNameRequired", path: ["businessName"] });
    }
  });

export type ProviderProfileFormValues = z.infer<typeof providerProfileFormSchema>;

// Seeds the edit form from the stored identity, converting nulls/numbers to the
// string form the inputs use.
export function profileFormDefaults(identity: ProviderIdentity): ProviderProfileFormValues {
  return {
    providerType: identity.providerType,
    displayName: identity.displayName,
    businessName: identity.businessName ?? "",
    bio: identity.bio ?? "",
    workStyle: identity.worksIndividually ? "solo" : "team",
    yearsOfExperience:
      identity.yearsOfExperience === null ? "" : String(identity.yearsOfExperience),
    teamSize: identity.teamSize === null ? "" : String(identity.teamSize),
    skills: identity.skills.join(", "),
  };
}

// Converts validated edit-form values into the service patch.
export function buildIdentityPatch(values: ProviderProfileFormValues): ProviderIdentityPatch {
  const worksIndividually = values.workStyle === "solo";

  return {
    providerType: values.providerType,
    displayName: values.displayName.trim(),
    businessName:
      values.providerType === "business" ? (values.businessName?.trim() ?? null) || null : null,
    bio: values.bio?.trim() ? values.bio.trim() : null,
    worksIndividually,
    yearsOfExperience: values.yearsOfExperience ? Number(values.yearsOfExperience) : null,
    teamSize: !worksIndividually && values.teamSize ? Number(values.teamSize) : null,
    skills: parseSkills(values.skills),
  };
}
