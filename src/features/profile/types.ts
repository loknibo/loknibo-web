// The profile domain is modelled against the agreed product scope (shared
// account with a verified email and phone), but no backend contract exists in
// this repository yet. The service boundary in `services/mock-profile-service`
// is the single place that fabricates data; everything else consumes these
// types so swapping in the real API only touches that file.

export type ContactVerification = {
  value: string;
  verified: boolean;
};

export type UserProfile = {
  avatarUrl: string | null;
  fullName: string;
  email: ContactVerification;
  phone: ContactVerification;
};

export type ProfileServiceErrorCode =
  "INVALID_OR_EXPIRED_CODE" | "INVALID_OR_EXPIRED_LINK" | "NETWORK_ERROR" | "PROFILE_UNAVAILABLE";

export type EmailVerificationRequest = {
  // The confirmation token the backend would email as part of a verification
  // link. It is surfaced in development only so the out-of-band step can be
  // completed without a real inbox (see the profile page's dev affordance).
  token: string;
};

export type ProfileService = {
  getProfile(): Promise<UserProfile>;
  updateFullName(fullName: string): Promise<UserProfile>;
  updateAvatar(dataUrl: string): Promise<UserProfile>;
  removeAvatar(): Promise<UserProfile>;
  requestPhoneCode(): Promise<void>;
  verifyPhoneCode(code: string): Promise<UserProfile>;
  requestEmailLink(): Promise<EmailVerificationRequest>;
  confirmEmailLink(token: string): Promise<UserProfile>;
};
