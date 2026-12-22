import { z } from "zod";

export const verifyEmailSearchSchema = z.object({
  email: z.string().default(""),
  token: z.string().default(""),
});

export const resetPasswordSearchSchema = z.object({
  token: z.string().default(""),
});

export const googleCallbackSearchSchema = z.object({
  scenario: z
    .enum(["success", "cancelled", "failure", "incomplete"])
    .catch("success")
    .default("success"),
});
