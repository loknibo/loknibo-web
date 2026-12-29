import { authService } from "@/features/auth/services/mock-auth-service";

import type {
  EmailVerificationRequest,
  ProfileService,
  ProfileServiceErrorCode,
  UserProfile,
} from "../types";

// Development-only stand-in for the profile endpoints. Like the auth mock, it
// keeps everything in memory for the life of the page and never persists
// personal, contact, or verification data, so none of it can reach local
// storage, logs, or analytics. The real backend contract will replace this
// file wholesale; nothing else in the feature fabricates data.
const mockVerificationCode = "123456";
const mockEmailToken = "loknibo-mock-email-verification";
const mockDefaultEmail = "demo.account@gmail.com";
const mockDefaultPhone = "01712345678";
const mockDefaultName = "Mohammad Rafiqul Islam Chowdhury";

export class ProfileServiceError extends Error {
  readonly code: ProfileServiceErrorCode;

  constructor(code: ProfileServiceErrorCode, message: string) {
    super(message);
    this.name = "ProfileServiceError";
    this.code = code;
  }
}

type MockProfileServiceOptions = {
  delay?: number;
};

function seedProfile(): UserProfile {
  // Reflect how the current session signed in when that identity is still in
  // memory, falling back to representative demo values otherwise.
  const identity = authService.getCurrentIdentity();
  const signedInWithEmail = identity?.identifier.includes("@") ?? false;

  return {
    avatarUrl: null,
    fullName: identity?.name ?? mockDefaultName,
    email: {
      value: signedInWithEmail ? (identity?.identifier ?? mockDefaultEmail) : mockDefaultEmail,
      verified: false,
    },
    phone: {
      value:
        identity && !signedInWithEmail
          ? (identity.identifier ?? mockDefaultPhone)
          : mockDefaultPhone,
      verified: false,
    },
  };
}

export function createMockProfileService({
  delay = 500,
}: MockProfileServiceOptions = {}): ProfileService {
  const wait = () => new Promise((resolve) => setTimeout(resolve, delay));
  let profile: UserProfile | null = null;

  const ensureProfile = (): UserProfile => {
    if (!profile) {
      profile = seedProfile();
    }

    return profile;
  };

  const snapshot = (): UserProfile => {
    const current = ensureProfile();

    return {
      avatarUrl: current.avatarUrl,
      fullName: current.fullName,
      email: { ...current.email },
      phone: { ...current.phone },
    };
  };

  return {
    async getProfile() {
      await wait();
      return snapshot();
    },

    async updateFullName(fullName) {
      await wait();
      const current = ensureProfile();
      current.fullName = fullName.trim();
      return snapshot();
    },

    async updateAvatar(dataUrl) {
      await wait();
      const current = ensureProfile();
      current.avatarUrl = dataUrl;
      return snapshot();
    },

    async removeAvatar() {
      await wait();
      const current = ensureProfile();
      current.avatarUrl = null;
      return snapshot();
    },

    async requestPhoneCode() {
      await wait();
      ensureProfile();
    },

    async verifyPhoneCode(code) {
      await wait();
      const current = ensureProfile();

      if (code !== mockVerificationCode) {
        throw new ProfileServiceError(
          "INVALID_OR_EXPIRED_CODE",
          "This verification code is invalid or expired",
        );
      }

      current.phone = { ...current.phone, verified: true };
      return snapshot();
    },

    async requestEmailLink(): Promise<EmailVerificationRequest> {
      await wait();
      ensureProfile();
      return { token: mockEmailToken };
    },

    async confirmEmailLink(token) {
      await wait();
      const current = ensureProfile();

      if (token !== mockEmailToken) {
        throw new ProfileServiceError(
          "INVALID_OR_EXPIRED_LINK",
          "This verification link is invalid or expired",
        );
      }

      current.email = { ...current.email, verified: true };
      return snapshot();
    },
  };
}

export function createUnavailableProfileService(): ProfileService {
  const unavailable = (): Promise<never> =>
    Promise.reject(
      new ProfileServiceError(
        "PROFILE_UNAVAILABLE",
        "Profile data is not configured for production",
      ),
    );

  return {
    getProfile: unavailable,
    updateFullName: unavailable,
    updateAvatar: unavailable,
    removeAvatar: unavailable,
    requestPhoneCode: unavailable,
    verifyPhoneCode: unavailable,
    requestEmailLink: unavailable,
    confirmEmailLink: unavailable,
  };
}

export const profileService: ProfileService = import.meta.env.PROD
  ? createUnavailableProfileService()
  : createMockProfileService();
