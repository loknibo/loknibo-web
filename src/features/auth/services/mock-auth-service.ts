import { z } from "zod";

import { getBrowserStorage } from "@/lib/browser-storage";

import type { AccountMode, AuthSession } from "../authorization";
import {
  loginSchema,
  normalizeBangladeshiPhone,
  registerSchema,
  resetPasswordSchema,
  verificationChallengeSchema,
  verificationCodeSchema,
} from "../schemas";
import type {
  AuthIdentity,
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
// Stand-in identity for sessions this mock boundary cannot otherwise name:
// a login challenge never collects a display name, and the mock Google
// callback never collects any profile data at all. The real backend
// contract will supply these from the authenticated account instead.
const mockDefaultDisplayName = "Mohammad Rafiqul Islam Chowdhury";
const mockGoogleIdentifier = "demo.account@gmail.com";
const authSessionSchema = z.object({
  user: z.object({
    id: z.string(),
    mode: z.enum(["seeker", "provider"]),
    // Supported modes are optional for sessions persisted before mode switching
    // existed; `getSupportedModes` falls back to the active mode when absent.
    modes: z.array(z.enum(["seeker", "provider"])).optional(),
    verified: z.boolean(),
    // Sessions persisted before onboarding existed lack this flag; treat them
    // as not yet onboarded rather than discarding the session.
    onboarded: z.boolean().default(false),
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
  // Names collected at registration, held only long enough to attach them to
  // the session once the matching verification code succeeds.
  const pendingRegistrationNames = new Map<string, string>();
  // The current account's display identity (name + the email/phone it signed
  // in with). Held only in this instance's memory, never persisted: it must
  // never reach local storage, so it cannot leak into logs, analytics, or a
  // shared device's storage. It is lost on a full page reload, same as the
  // rest of this mock boundary's in-memory router context.
  let currentIdentity: AuthIdentity | null = null;

  const completeAuth = (requiresOnboarding: boolean, identity: AuthIdentity): AuthRedirect => {
    const session: AuthSession = {
      user: {
        id: "mock-user-1",
        mode: "seeker",
        // The demo account supports both workspaces so mode switching can be
        // exercised end to end; the real backend supplies the actual set.
        modes: ["seeker", "provider"],
        verified: true,
        onboarded: !requiresOnboarding,
      },
    };
    persistSession(storage, session);
    currentIdentity = identity;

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

      pendingRegistrationNames.set(normalizedIdentifier, input.name);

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

      const { identifier, purpose } = parsedChallenge.data;
      const requiresOnboarding =
        purpose === "register" || identifier === "new@loknibo.test" || identifier === "01812345678";
      const name = pendingRegistrationNames.get(identifier) ?? mockDefaultDisplayName;
      pendingRegistrationNames.delete(identifier);

      return completeAuth(requiresOnboarding, { identifier, name });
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

      return completeAuth(input.scenario === "incomplete", {
        identifier: mockGoogleIdentifier,
        name: mockDefaultDisplayName,
      });
    },

    getStoredSession() {
      return readSession(storage);
    },

    getCurrentIdentity() {
      return currentIdentity;
    },

    async logout() {
      await wait();
      clearSession(storage);
      currentIdentity = null;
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
    getCurrentIdentity: () => null,
    logout: () => Promise.resolve(),
  };
}

// Flips the stored session's onboarded flag once onboarding completes, so the
// route guards see the account as onboarded on the next navigation. The session
// storage key is owned by this module; keep all writes to it here.
export function markSessionOnboarded(
  onboarded: boolean,
  storage: Storage | null = getBrowserStorage(),
): AuthSession | null {
  const session = readSession(storage);

  if (!session) {
    return null;
  }

  const updated: AuthSession = {
    user: { ...session.user, onboarded },
  };
  persistSession(storage, updated);

  return updated;
}

// Switches the account's active workspace without touching its supported modes
// or any other account data. Refuses to switch into a mode the account does not
// support, so the session can never claim access it was not granted. The
// session storage key is owned by this module; keep all writes to it here.
export function setActiveSessionMode(
  mode: AccountMode,
  storage: Storage | null = getBrowserStorage(),
): AuthSession | null {
  const session = readSession(storage);

  if (!session) {
    return null;
  }

  const supported =
    session.user.modes && session.user.modes.length > 0 ? session.user.modes : [session.user.mode];

  if (!supported.includes(mode)) {
    return session;
  }

  const updated: AuthSession = {
    user: { ...session.user, mode },
  };
  persistSession(storage, updated);

  return updated;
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
