import { useCallback, useEffect, useState } from "react";

import type { OnboardingLocation } from "../types";

export type CurrentLocation = Extract<OnboardingLocation, { method: "current" }>;

export type GeolocationStatus =
  "unsupported" | "idle" | "requesting" | "granted" | "denied" | "unavailable";

function hasGeolocation(): boolean {
  return typeof navigator !== "undefined" && "geolocation" in navigator;
}

export function useGeolocation(initial: CurrentLocation | null = null) {
  const [status, setStatus] = useState<GeolocationStatus>(initial ? "granted" : "idle");
  const [location, setLocation] = useState<CurrentLocation | null>(initial);

  // Reading support in an effect keeps the hook safe during server rendering,
  // where `navigator` is unavailable.
  useEffect(() => {
    if (!hasGeolocation()) {
      setStatus("unsupported");
    }
  }, []);

  const request = useCallback(() => {
    if (!hasGeolocation()) {
      setStatus("unsupported");
      return;
    }

    setStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          method: "current",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          address: null,
          placeId: null,
          capturedAt: new Date().toISOString(),
        });
        setStatus("granted");
      },
      (error) => {
        setStatus(error.code === error.PERMISSION_DENIED ? "denied" : "unavailable");
      },
      { enableHighAccuracy: false, maximumAge: 0, timeout: 10000 },
    );
  }, []);

  const reset = useCallback(() => {
    setLocation(null);
    setStatus((current) => (current === "unsupported" ? current : "idle"));
  }, []);

  return { status, location, request, reset };
}
