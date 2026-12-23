import { z } from "zod";

import { credentialAuthMethodSchema } from "./auth-method-preference";

const emailSchema = z.email("invalidEmail");
const passwordSchema = z
  .string()
  .min(8, "passwordTooShort")
  .regex(/[A-Za-z]/, "passwordLetterRequired")
  .regex(/\d/, "passwordNumberRequired");
const bangladeshiPhonePattern = /^01[3-9]\d{8}$/;
const banglaDigitPattern = /[০-৯]/g;
const phoneSeparatorPattern = /[\s-]/g;
const bangladeshiCountryCodePattern = /^\+?880/;
const bangladeshiPhoneInputSchema = z.string().transform(normalizeBangladeshiPhone);
export const bangladeshiPhoneSchema = bangladeshiPhoneInputSchema.refine(
  (phone) => bangladeshiPhonePattern.test(phone),
  "invalidPhone",
);

const verificationPurposeSchema = z.enum(["login", "register"]);

export const loginSchema = z
  .object({
    method: credentialAuthMethodSchema,
    phone: bangladeshiPhoneInputSchema,
    email: z.string(),
    password: z.string().min(1, "required"),
  })
  .superRefine((values, context) => {
    const field = values.method === "phone" ? "phone" : "email";
    const result =
      values.method === "phone"
        ? bangladeshiPhoneSchema.safeParse(values.phone)
        : emailSchema.safeParse(values.email);

    if (!result.success) {
      context.addIssue({
        code: "custom",
        message: result.error.issues[0]?.message ?? "required",
        path: [field],
      });
    }
  });

export const registerSchema = z
  .object({
    method: credentialAuthMethodSchema,
    name: z.string().trim().min(2, "nameTooShort"),
    phone: bangladeshiPhoneInputSchema,
    email: z.string(),
    password: passwordSchema,
  })
  .superRefine((values, context) => {
    const field = values.method === "phone" ? "phone" : "email";
    const result =
      values.method === "phone"
        ? bangladeshiPhoneSchema.safeParse(values.phone)
        : emailSchema.safeParse(values.email);

    if (!result.success) {
      context.addIssue({
        code: "custom",
        message: result.error.issues[0]?.message ?? "required",
        path: [field],
      });
    }
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "invalidResetToken"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "required"),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    message: "passwordMismatch",
    path: ["confirmPassword"],
  });

export const verificationCodeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "invalidOtp"),
});

export const verificationChallengeSchema = z.discriminatedUnion("method", [
  z.object({
    method: z.literal("phone"),
    purpose: verificationPurposeSchema,
    identifier: bangladeshiPhoneSchema,
  }),
  z.object({
    method: z.literal("email"),
    purpose: verificationPurposeSchema,
    identifier: emailSchema,
  }),
]);

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type VerificationCodeFormValues = z.infer<typeof verificationCodeSchema>;

export function normalizeBangladeshiPhone(value: string) {
  const normalizedDigits = value
    .replace(banglaDigitPattern, (digit) => String(digit.charCodeAt(0) - "০".charCodeAt(0)))
    .replace(phoneSeparatorPattern, "");
  const withoutCountryCode = normalizedDigits.replace(bangladeshiCountryCodePattern, "");

  return withoutCountryCode.length === 10 ? `0${withoutCountryCode}` : withoutCountryCode;
}
