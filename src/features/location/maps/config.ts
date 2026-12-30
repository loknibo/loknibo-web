// Shared tuning for the Google Maps location picker used by onboarding and the
// profile address editor. Values are client-side presentation defaults only —
// they are not a product/location contract and must not be treated as canonical
// server data.

export type LatLng = { lat: number; lng: number };

// A map-confirmed geographic point. Reused across features; feature-specific
// metadata (e.g. onboarding's capturedAt) is composed on top of this shape.
export type GeoPoint = {
  latitude: number;
  longitude: number;
  address: string | null;
  placeId: string | null;
};

// Central Dhaka. Used to center the map before a point is chosen and to bias
// Places autocomplete toward the city.
export const DHAKA_CENTER: LatLng = { lat: 23.8103, lng: 90.4125 };

export const SELECTED_MAP_ZOOM = 16;

// CLDR region code for Bangladesh. Restricts autocomplete results to the
// country and formats addresses for it.
export const BANGLADESH_REGION_CODE = "bd";

// Soft bias radius (metres) around Dhaka for autocomplete ranking. Results
// outside the radius are still allowed (bias, not restriction).
export const DHAKA_BIAS_RADIUS_METERS = 40_000;

// Minimum characters before issuing an autocomplete request, and the debounce
// window, to keep billable Places requests to a reasonable volume.
export const AUTOCOMPLETE_MIN_LENGTH = 2;
export const AUTOCOMPLETE_DEBOUNCE_MS = 250;

// Map the app locale onto a Google Maps / Places language code.
export function mapsLanguageForLocale(locale: string): string {
  return locale === "bn" ? "bn" : "en";
}
