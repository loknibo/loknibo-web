import { getClientEnvironment } from "@/lib/env";

// Returns the browser Google Maps API key, or null when it is not configured.
// A null result means callers must fall back to a non-map experience.
export function useMapsKey(): string | null {
  try {
    return getClientEnvironment().googleMapsApiKey;
  } catch {
    return null;
  }
}
