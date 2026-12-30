import { getClientEnvironment } from "@/lib/env";

// Returns the browser Google Maps API key, or null when it is not configured.
// A null result means the location step must fall back to plain text input.
export function useMapsKey(): string | null {
  try {
    return getClientEnvironment().googleMapsApiKey;
  } catch {
    return null;
  }
}
