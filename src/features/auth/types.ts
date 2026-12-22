import type { AuthSession } from "./authorization";

export type AuthProvider = "email" | "google";

export type AuthRedirect = {
  requiresOnboarding: boolean;
  redirectTo: "/app" | "/onboarding";
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type RegistrationResult = {
  email: string;
  verificationToken: string;
};

export type VerifyEmailInput = {
  token: string;
};

export type RequestPasswordResetInput = {
  email: string;
};

export type ResetPasswordInput = {
  token: string;
  password: string;
  confirmPassword: string;
};

export type GoogleCallbackScenario = "success" | "cancelled" | "failure" | "incomplete";

export type GoogleCallbackInput = {
  scenario: GoogleCallbackScenario;
};

export type AuthService = {
  login(input: LoginInput): Promise<AuthRedirect>;
  register(input: RegisterInput): Promise<RegistrationResult>;
  verifyEmail(input: VerifyEmailInput): Promise<AuthRedirect>;
  resendVerification(email: string): Promise<void>;
  requestPasswordReset(input: RequestPasswordResetInput): Promise<void>;
  resetPassword(input: ResetPasswordInput): Promise<void>;
  completeGoogleCallback(input: GoogleCallbackInput): Promise<AuthRedirect>;
  getStoredSession(): AuthSession | null;
};
