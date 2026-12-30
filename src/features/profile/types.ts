// The profile domain is modelled against the agreed product scope (shared
// account with a verified email and phone), but no backend contract exists in
// this repository yet. The service boundary in `services/mock-profile-service`
// is the single place that fabricates data; everything else consumes these
// types so swapping in the real API only touches that file.

export type ContactVerification = {
  // `null` when the account has no value for this contact method yet. A user
  // may register with only an email or only a phone number, so neither contact
  // is guaranteed to exist.
  value: string | null;
  verified: boolean;
};

// A map-confirmed location for the address. `address`/`placeId` may be null
// before geocoding resolves or when the lookup fails. Mirrors the shared
// location feature's GeoPoint shape.
export type ProfileGeoPoint = {
  latitude: number;
  longitude: number;
  address: string | null;
  placeId: string | null;
};

// Structured address. `area` and `city` are required; the rest are optional and
// stored as null when blank. `geoPoint` is present only when the user picked a
// map location. This client-side shape sits behind the unimplemented backend
// boundary and is not a canonical server representation or location taxonomy.
export type ProfileAddress = {
  housePlotNumber: string | null;
  roadNumber: string | null;
  area: string;
  city: string;
  postalCode: string | null;
  geoPoint: ProfileGeoPoint | null;
};

export type UserProfile = {
  avatarUrl: string | null;
  fullName: string;
  email: ContactVerification;
  phone: ContactVerification;
  // `null` when the account has no address yet.
  address: ProfileAddress | null;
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
  // Setting a new email or phone number always returns the contact to an
  // unverified state; the caller then runs the matching verification flow.
  updateEmail(email: string): Promise<UserProfile>;
  updatePhone(phone: string): Promise<UserProfile>;
  // Adds or replaces the account's structured address (with an optional map
  // location); `removeAddress` clears it entirely.
  updateAddress(address: ProfileAddress): Promise<UserProfile>;
  removeAddress(): Promise<UserProfile>;
  requestPhoneCode(): Promise<void>;
  verifyPhoneCode(code: string): Promise<UserProfile>;
  requestEmailLink(): Promise<EmailVerificationRequest>;
  confirmEmailLink(token: string): Promise<UserProfile>;
  // Permanently deletes the account. There is no profile left to return; the
  // caller clears the session and redirects after this resolves.
  deleteAccount(): Promise<void>;
};
