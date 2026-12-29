import { z } from "zod";

import { bangladeshiPhoneSchema } from "@/features/auth/schemas";

export const onboardingModeSchema = z.object({
  mode: z.enum(["seeker", "provider"], { message: "modeRequired" }),
});

export const manualLocationSchema = z.object({
  method: z.literal("manual"),
  area: z.string().trim().min(2, "areaTooShort").max(120, "areaTooLong"),
});

export const currentLocationSchema = z.object({
  method: z.literal("current"),
  latitude: z.number(),
  longitude: z.number(),
  capturedAt: z.string().min(1),
});

export const onboardingLocationSchema = z.discriminatedUnion("method", [
  currentLocationSchema,
  manualLocationSchema,
]);

export const onboardingPhoneSchema = z.object({
  phone: bangladeshiPhoneSchema,
});

export const onboardingDraftSchema = z.object({
  mode: z.enum(["seeker", "provider"]).nullable(),
  location: onboardingLocationSchema.nullable(),
});

export type OnboardingModeFormValues = z.infer<typeof onboardingModeSchema>;
export type ManualLocationFormValues = z.infer<typeof manualLocationSchema>;
export type OnboardingPhoneFormValues = z.infer<typeof onboardingPhoneSchema>;
