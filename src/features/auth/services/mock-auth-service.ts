import { z } from "zod";

import { getBrowserStorage } from "@/lib/browser-storage";

import type { AuthSession } from "../authorization";
import {
  loginSchema,
  normalizeBangladeshiPhone,
  registerSchema,
  resetPasswordSchema,
  verificationChallengeSchema,
  verificationCodeSchema,
} from "../schemas";
import type {
  AuthRedirect,
  AuthService,
  GoogleCallbackInput,
  PasswordLoginInput,
  RegisterInput,
  ResetPasswordInput,
  VerificationChallenge,
  VerifyCodeInput,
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
  "PHONE_EXISTS",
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
    async startPasswordLogin(input: PasswordLoginInput) {
      await wait();
      const normalizedIdentifier =
        input.method === "phone" ? normalizeBangladeshiPhone(input.identifier) : input.identifier;
      const parsed = loginSchema.safeParse({
        method: input.method,
        email: input.method === "email" ? normalizedIdentifier : "",
        phone: input.method === "phone" ? normalizedIdentifier : "",
        password: input.password,
      });

      if (!parsed.success) {
        throw new AuthServiceError("INVALID_CREDENTIALS", "Enter valid credentials.");
      }

      if (
        (input.method === "email" && normalizedIdentifier === "network@loknibo.test") ||
        (input.method === "phone" && normalizedIdentifier === "01912345678")
      ) {
        throw new AuthServiceError("NETWORK_ERROR", "Mock network request failed.");
      }

      const acceptedIdentifiers =
        input.method === "email"
          ? ["demo@loknibo.test", "new@loknibo.test"]
          : ["01712345678", "01812345678"];
      if (!acceptedIdentifiers.includes(normalizedIdentifier)) {
        throw new AuthServiceError("INVALID_CREDENTIALS", "Email or password is incorrect.");
      }

      return {
        method: input.method,
        purpose: "login",
        identifier: normalizedIdentifier,
      };
    },

    async register(input: RegisterInput) {
      await wait();
      const normalizedIdentifier =
        input.method === "phone" ? normalizeBangladeshiPhone(input.identifier) : input.identifier;
      const parsed = registerSchema.safeParse({
        method: input.method,
        name: input.name,
        email: input.method === "email" ? normalizedIdentifier : "",
        phone: input.method === "phone" ? normalizedIdentifier : "",
        password: input.password,
      });

      if (!parsed.success) {
        throw new AuthServiceError("INVALID_CREDENTIALS", "Enter valid registration details.");
      }

      if (input.method === "email" && normalizedIdentifier === registeredEmail) {
        throw new AuthServiceError("EMAIL_EXISTS", "An account already uses this email.");
      }

      if (
        input.method === "phone" &&
        ["01712345678", "01812345678"].includes(normalizedIdentifier)
      ) {
        throw new AuthServiceError("PHONE_EXISTS", "An account already uses this mobile number.");
      }

      if (
        (input.method === "email" && normalizedIdentifier === "network@loknibo.test") ||
        (input.method === "phone" && normalizedIdentifier === "01912345678")
      ) {
        throw new AuthServiceError("NETWORK_ERROR", "Mock network request failed.");
      }

      return {
        method: input.method,
        purpose: "register",
        identifier: normalizedIdentifier,
      };
    },

    async verifyCode(input: VerifyCodeInput) {
      await wait();
      const parsedChallenge = verificationChallengeSchema.safeParse(input);

      if (
        !parsedChallenge.success ||
        !verificationCodeSchema.safeParse({ code: input.code }).success ||
        input.code !== verificationCode
      ) {
        throw new AuthServiceError(
          "INVALID_OR_EXPIRED_CODE",
          "This verification code is invalid or expired.",
        );
      }

      const requiresOnboarding =
        parsedChallenge.data.purpose === "register" ||
        parsedChallenge.data.identifier === "new@loknibo.test" ||
        parsedChallenge.data.identifier === "01812345678";

      return completeAuth(requiresOnboarding);
    },

    async resendCode(challenge: VerificationChallenge) {
      await wait();

      if (!verificationChallengeSchema.safeParse(challenge).success) {
        throw new AuthServiceError(
          "INVALID_OR_EXPIRED_CODE",
          "This verification code is invalid or expired.",
        );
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

    async logout() {
      await wait();
      clearSession(storage);
    },
  };
}

export const authService: AuthService = import.meta.env.PROD
  ? createUnavailableAuthService()
  : createMockAuthService();

export function createUnavailableAuthService(): AuthService {
  const unavailable = (): Promise<never> =>
    Promise.reject(
      new AuthServiceError(
        "MOCK_AUTH_UNAVAILABLE",
        "Authentication is not configured for production.",
      ),
    );

  return {
    startPasswordLogin: unavailable,
    register: unavailable,
    verifyCode: unavailable,
    resendCode: unavailable,
    requestPasswordReset: unavailable,
    resetPassword: unavailable,
    completeGoogleCallback: unavailable,
    getStoredSession: () => null,
    logout: () => Promise.resolve(),
  };
}

function persistSession(storage: Storage | null, session: AuthSession) {
  storage?.setItem(mockSessionStorageKey, JSON.stringify(session));
}

function clearSession(storage: Storage | null) {
  storage?.removeItem(mockSessionStorageKey);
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
