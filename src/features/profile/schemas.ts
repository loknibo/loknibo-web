import { z } from "zod";

// Error identifiers map to `profile:settings.errors.*` translation keys. They
// are resolved through `useProfileErrorMessage` so the schema stays free of
// user-facing copy.
export const fullNameSchema = z.object({
  fullName: z.string().trim().min(1, "nameRequired").min(2, "nameTooShort"),
});

export const phoneCodeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "invalidOtp"),
});

export type FullNameFormValues = z.infer<typeof fullNameSchema>;
export type PhoneCodeFormValues = z.infer<typeof phoneCodeSchema>;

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
