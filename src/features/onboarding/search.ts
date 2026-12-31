import { z } from "zod";

export const onboardingSearchSchema = z.object({
  step: z.enum(["mode", "location", "phone", "review"]).optional(),
  // Where to go after onboarding; validated by `parseReturnPath` when read.
  redirect: z.string().optional().catch(undefined),
});

export type OnboardingSearch = z.infer<typeof onboardingSearchSchema>;
