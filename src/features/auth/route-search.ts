import { z } from "zod";

import { authMethodSchema, credentialAuthMethodSchema } from "./auth-method-preference";

export const loginSearchSchema = z
  .object({
    method: authMethodSchema.optional().catch(undefined),
  })
  .loose();

export const registerSearchSchema = z
  .object({
    method: credentialAuthMethodSchema.optional().catch(undefined),
  })
  .loose();

export const verifySearchSchema = z.object({
  method: credentialAuthMethodSchema.optional().catch(undefined),
  purpose: z.enum(["login", "register"]).optional().catch(undefined),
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
