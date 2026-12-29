import type { AuthSession } from "./authorization";

export type AuthMethod = "phone" | "email" | "google";
export type CredentialAuthMethod = Exclude<AuthMethod, "google">;
export type VerificationPurpose = "login" | "register";

export type AuthRedirect = {
  requiresOnboarding: boolean;
  redirectTo: "/app" | "/onboarding";
};

export type PasswordLoginInput = {
  method: CredentialAuthMethod;
  identifier: string;
  password: string;
};

export type RegisterInput = {
  method: CredentialAuthMethod;
  name: string;
  identifier: string;
  password: string;
};

export type VerificationChallenge = {
  method: CredentialAuthMethod;
  purpose: VerificationPurpose;
  identifier: string;
};

export type VerifyCodeInput = VerificationChallenge & {
  code: string;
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

// The signed-in account's display identity: a name and the email or phone
// number it signed in with. Held only in memory for the life of the page,
// never persisted (see getCurrentIdentity), so it never reaches local
// storage, logs, or analytics.
export type AuthIdentity = {
  name: string;
  identifier: string;
};

export type AuthService = {
  startPasswordLogin(input: PasswordLoginInput): Promise<VerificationChallenge>;
  register(input: RegisterInput): Promise<VerificationChallenge>;
  verifyCode(input: VerifyCodeInput): Promise<AuthRedirect>;
  resendCode(challenge: VerificationChallenge): Promise<void>;
  requestPasswordReset(input: RequestPasswordResetInput): Promise<void>;
  resetPassword(input: ResetPasswordInput): Promise<void>;
  completeGoogleCallback(input: GoogleCallbackInput): Promise<AuthRedirect>;
  getStoredSession(): AuthSession | null;
  getCurrentIdentity(): AuthIdentity | null;
  logout(): Promise<void>;
};
