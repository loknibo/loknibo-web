import { z } from "zod";

import type { AuthSession } from "../authorization";
import {
  loginSchema,
  phoneLoginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyPhoneLoginSchema,
} from "../schemas";
import type {
  AuthRedirect,
  AuthService,
  GoogleCallbackInput,
  LoginInput,
  RegisterInput,
  RegistrationResult,
  ResetPasswordInput,
  VerifyEmailInput,
} from "../types";

const mockSessionStorageKey = "loknibo:mock-auth-session";
const registeredEmail = "existing@loknibo.test";
const verificationCode = "123456";
const resetToken = "loknibo-mock-reset";
const authSessionSchema = z.object({
  user: z.object({
    id: z.string(),
    mode: z.enum(["seeker", "provider"]),
    verified: z.boolean(),
  }),
});

export const mockAuthErrorCodes = [
  "AUTH_CANCELLED",
  "EMAIL_EXISTS",
  "INVALID_CREDENTIALS",
  "INVALID_OR_EXPIRED_CODE",
  "INVALID_OR_EXPIRED_TOKEN",
  "MOCK_AUTH_UNAVAILABLE",
  "NETWORK_ERROR",
  "UNVERIFIED_EMAIL",
] as const;

export type MockAuthErrorCode = (typeof mockAuthErrorCodes)[number];

export class AuthServiceError extends Error {
  readonly code: MockAuthErrorCode;

  constructor(code: MockAuthErrorCode, message: string) {
    super(message);
    this.name = "AuthServiceError";
    this.code = code;
  }
}

type MockAuthServiceOptions = {
  delay?: number;
  storage?: Storage | null;
};

export function createMockAuthService({
  delay = 500,
  storage = getBrowserStorage(),
}: MockAuthServiceOptions = {}): AuthService {
  const wait = () => new Promise((resolve) => setTimeout(resolve, delay));

  const completeAuth = (requiresOnboarding: boolean): AuthRedirect => {
    const session: AuthSession = {
      user: {
        id: "mock-user-1",
        mode: "seeker",
        verified: true,
      },
    };
    persistSession(storage, session);

    return {
      requiresOnboarding,
      redirectTo: requiresOnboarding ? "/onboarding" : "/app",
    };
  };

  return {
    async login(input: LoginInput) {
      await wait();
      const parsed = loginSchema.safeParse(input);

      if (!parsed.success) {
        throw new AuthServiceError("INVALID_CREDENTIALS", "Enter valid credentials.");
      }

      if (input.email === "network@loknibo.test") {
        throw new AuthServiceError("NETWORK_ERROR", "Mock network request failed.");
      }

      if (input.email === "unverified@loknibo.test") {
        throw new AuthServiceError("UNVERIFIED_EMAIL", "Verify your email before signing in.");
      }

      if (input.email !== "demo@loknibo.test" && input.email !== "new@loknibo.test") {
        throw new AuthServiceError("INVALID_CREDENTIALS", "Email or password is incorrect.");
      }

      return completeAuth(input.email === "new@loknibo.test");
    },

    async register(input: RegisterInput): Promise<RegistrationResult> {
      await wait();
      const parsed = registerSchema.safeParse(input);

      if (!parsed.success) {
        throw new AuthServiceError("INVALID_CREDENTIALS", "Enter valid registration details.");
      }

      if (input.email === registeredEmail) {
        throw new AuthServiceError("EMAIL_EXISTS", "An account already uses this email.");
      }

      if (input.email === "network@loknibo.test") {
        throw new AuthServiceError("NETWORK_ERROR", "Mock network request failed.");
      }

      return {
        email: input.email,
      };
    },

    async requestPhoneLogin(input) {
      await wait();

      if (!phoneLoginSchema.safeParse(input).success) {
        throw new AuthServiceError("INVALID_CREDENTIALS", "Enter a valid phone number.");
      }
    },

    async verifyPhoneLogin(input) {
      await wait();

      const validPhone = phoneLoginSchema.safeParse({ phone: input.phone }).success;
      const validCode = verifyPhoneLoginSchema.safeParse({ code: input.code }).success;

      if (!validPhone || !validCode || input.code !== verificationCode) {
        throw new AuthServiceError(
          "INVALID_OR_EXPIRED_CODE",
          "This verification code is invalid or expired.",
        );
      }

      return completeAuth(false);
    },

    async verifyEmail(input: VerifyEmailInput) {
      await wait();

      const validEmail = z.email().safeParse(input.email).success;

      if (!validEmail || input.code !== verificationCode) {
        throw new AuthServiceError(
          "INVALID_OR_EXPIRED_CODE",
          "This verification code is invalid or expired.",
        );
      }

      return completeAuth(true);
    },

    async resendVerification(email: string) {
      await wait();

      if (!z.email().safeParse(email).success) {
        throw new AuthServiceError("INVALID_CREDENTIALS", "Enter an email address.");
      }
    },

    async requestPasswordReset({ email }) {
      await wait();

      if (email === "network@loknibo.test") {
        throw new AuthServiceError("NETWORK_ERROR", "Mock network request failed.");
      }
    },

    async resetPassword(input: ResetPasswordInput) {
      await wait();
      const parsed = resetPasswordSchema.safeParse(input);

      if (!parsed.success || input.token !== resetToken) {
        throw new AuthServiceError(
          "INVALID_OR_EXPIRED_TOKEN",
          "This password reset link is invalid or expired.",
        );
      }
    },

    async completeGoogleCallback(input: GoogleCallbackInput) {
      await wait();

      if (input.scenario === "cancelled") {
        throw new AuthServiceError("AUTH_CANCELLED", "Google sign-in was cancelled.");
      }

      if (input.scenario === "failure") {
        throw new AuthServiceError("NETWORK_ERROR", "Google sign-in could not be completed.");
      }

      return completeAuth(input.scenario === "incomplete");
    },

    getStoredSession() {
      return readSession(storage);
    },
  };
}

export const authService: AuthService = import.meta.env.PROD
  ? createUnavailableAuthService()
  : createMockAuthService();

function createUnavailableAuthService(): AuthService {
  const unavailable = (): Promise<never> =>
    Promise.reject(
      new AuthServiceError(
        "MOCK_AUTH_UNAVAILABLE",
        "Authentication is not configured for production.",
      ),
    );

  return {
    login: unavailable,
    requestPhoneLogin: unavailable,
    verifyPhoneLogin: unavailable,
    register: unavailable,
    verifyEmail: unavailable,
    resendVerification: unavailable,
    requestPasswordReset: unavailable,
    resetPassword: unavailable,
    completeGoogleCallback: unavailable,
    getStoredSession: () => null,
  };
}

function getBrowserStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function persistSession(storage: Storage | null, session: AuthSession) {
  storage?.setItem(mockSessionStorageKey, JSON.stringify(session));
}

function readSession(storage: Storage | null): AuthSession | null {
  if (!storage) {
    return null;
  }

  const rawSession = storage.getItem(mockSessionStorageKey);

  if (!rawSession) {
    return null;
  }

  try {
    const result = authSessionSchema.safeParse(JSON.parse(rawSession));

    if (result.success) {
      return result.data;
    }
  } catch {
    storage.removeItem(mockSessionStorageKey);
  }

  storage.removeItem(mockSessionStorageKey);
  return null;
}
