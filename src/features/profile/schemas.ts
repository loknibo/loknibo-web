import { z } from "zod";

import { bangladeshiPhoneSchema } from "@/features/auth/schemas";

import type { ProfileAddress } from "./types";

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

const profileGeoPointSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().nullable(),
  placeId: z.string().nullable(),
});

// Form-level validation for the address editor. `area` and `city` are required
// (2–120 chars); the rest are optional free text with a length cap. Error
// identifiers map to `profile:settings.address.validation.*`. Field values stay
// strings here (the form); `normalizeProfileAddress` converts a validated form
// value into the stored `ProfileAddress`, normalizing blanks to null.
export const profileAddressSchema = z.object({
  housePlotNumber: z.string().trim().max(80, "fieldTooLong"),
  roadNumber: z.string().trim().max(80, "fieldTooLong"),
  area: z.string().trim().min(1, "areaRequired").min(2, "areaTooShort").max(120, "areaTooLong"),
  city: z.string().trim().min(1, "cityRequired").min(2, "cityTooShort").max(120, "cityTooLong"),
  postalCode: z.string().trim().max(20, "fieldTooLong"),
  geoPoint: profileGeoPointSchema.nullable(),
});

export type ProfileAddressFormValues = z.infer<typeof profileAddressSchema>;

function blankToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function normalizeProfileAddress(values: ProfileAddressFormValues): ProfileAddress {
  return {
    housePlotNumber: blankToNull(values.housePlotNumber),
    roadNumber: blankToNull(values.roadNumber),
    area: values.area.trim(),
    city: values.city.trim(),
    postalCode: blankToNull(values.postalCode),
    geoPoint: values.geoPoint,
  };
}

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
