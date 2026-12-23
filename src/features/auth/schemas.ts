import { z } from "zod";

const emailSchema = z.email("invalidEmail");
const passwordSchema = z
  .string()
  .min(8, "passwordTooShort")
  .regex(/[A-Za-z]/, "passwordLetterRequired")
  .regex(/\d/, "passwordNumberRequired");
const bangladeshiPhoneSchema = z.string().regex(/^01[3-9]\d{8}$/, "invalidPhone");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "required"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "nameTooShort"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "required"),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    message: "passwordMismatch",
    path: ["confirmPassword"],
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

export const verifyEmailCodeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "invalidOtp"),
});

export const verifyEmailRequestSchema = z.object({
  email: emailSchema,
});

export const phoneLoginSchema = z.object({
  phone: bangladeshiPhoneSchema,
});

export const verifyPhoneLoginSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "invalidOtp"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type PhoneLoginFormValues = z.infer<typeof phoneLoginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type VerifyEmailFormValues = z.infer<typeof verifyEmailCodeSchema>;
export type VerifyPhoneLoginFormValues = z.infer<typeof verifyPhoneLoginSchema>;
