import { z } from "zod";

export const onboardingSearchSchema = z.object({
  step: z.enum(["mode", "location", "phone", "review"]).optional(),
});

export type OnboardingSearch = z.infer<typeof onboardingSearchSchema>;
