import { z } from "zod";

import { bangladeshiPhoneSchema } from "@/features/auth/schemas";

// Error identifiers map to `profile:settings.errors.*` translation keys. They
// are resolved through `useProfileErrorMessage` so the schema stays free of
// user-facing copy.
export const fullNameSchema = z.object({
  fullName: z.string().trim().min(1, "nameRequired").min(2, "nameTooShort"),
});

export const phoneCodeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "invalidOtp"),
});

// Collected before verification when a contact value is added or changed.
export const emailContactSchema = z.object({
  email: z.string().trim().pipe(z.email("invalidEmail")),
});

// Reuses the auth boundary's Bangladeshi number normalisation so the two entry
// points stay consistent; `phone` is emitted in the canonical `01XXXXXXXXX`
// form the services and formatting expect.
export const phoneContactSchema = z.object({
  phone: bangladeshiPhoneSchema,
});

export type FullNameFormValues = z.infer<typeof fullNameSchema>;
export type PhoneCodeFormValues = z.infer<typeof phoneCodeSchema>;
export type EmailContactFormValues = z.infer<typeof emailContactSchema>;
export type PhoneContactFormValues = z.infer<typeof phoneContactSchema>;

const avatarAllowedTypes = ["image/jpeg", "image/png", "image/webp"] as const;
const avatarMaxBytes = 2 * 1024 * 1024;

export type AvatarValidationError = "avatarType" | "avatarSize";

export function validateAvatarFile(file: File): AvatarValidationError | null {
  if (!avatarAllowedTypes.includes(file.type as (typeof avatarAllowedTypes)[number])) {
    return "avatarType";
  }

  if (file.size > avatarMaxBytes) {
    return "avatarSize";
  }

  return null;
}
