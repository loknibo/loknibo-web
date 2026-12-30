import { authService } from "@/features/auth/services/mock-auth-service";

import type {
  EmailVerificationRequest,
  ProfileAddress,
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
  // memory. A session carries a single identifier, so only the matching
  // contact method is populated; the other starts absent, mirroring an account
  // registered with just one of the two. Without an in-memory identity, fall
  // back to a representative demo that has an email but no phone number, so the
  // empty-contact state is exercised out of the box.
  const identity = authService.getCurrentIdentity();

  if (!identity) {
    return {
      avatarUrl: null,
      fullName: mockDefaultName,
      email: { value: mockDefaultEmail, verified: false },
      phone: { value: null, verified: false },
      address: null,
    };
  }

  const signedInWithEmail = identity.identifier.includes("@");

  return {
    avatarUrl: null,
    fullName: identity.name ?? mockDefaultName,
    email: { value: signedInWithEmail ? identity.identifier : null, verified: false },
    phone: { value: signedInWithEmail ? null : identity.identifier, verified: false },
    address: null,
  };
}

// Deep copies an address so neither the caller's input nor the stored value can
// be mutated through a shared reference.
function cloneAddress(address: ProfileAddress): ProfileAddress {
  return {
    housePlotNumber: address.housePlotNumber,
    roadNumber: address.roadNumber,
    area: address.area,
    city: address.city,
    postalCode: address.postalCode,
    geoPoint: address.geoPoint ? { ...address.geoPoint } : null,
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
      address: current.address ? cloneAddress(current.address) : null,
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

    async updateEmail(email) {
      await wait();
      const current = ensureProfile();
      // A changed address is never carried over as verified.
      current.email = { value: email.trim(), verified: false };
      return snapshot();
    },

    async updatePhone(phone) {
      await wait();
      const current = ensureProfile();
      current.phone = { value: phone.trim(), verified: false };
      return snapshot();
    },

    async updateAddress(address) {
      await wait();
      const current = ensureProfile();
      current.address = cloneAddress(address);
      return snapshot();
    },

    async removeAddress() {
      await wait();
      const current = ensureProfile();
      current.address = null;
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

    async deleteAccount() {
      await wait();
      // Drop the in-memory profile so a fresh seed is produced if this mock is
      // reused. Session teardown and redirect are the caller's responsibility
      // (via useLogout), keeping deletion and navigation concerns separate.
      profile = null;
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
    updateEmail: unavailable,
    updatePhone: unavailable,
    updateAddress: unavailable,
    removeAddress: unavailable,
    requestPhoneCode: unavailable,
    verifyPhoneCode: unavailable,
    requestEmailLink: unavailable,
    confirmEmailLink: unavailable,
    deleteAccount: unavailable,
  };
}

export const profileService: ProfileService = import.meta.env.PROD
  ? createUnavailableProfileService()
  : createMockProfileService();
