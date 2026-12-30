import { useCallback, useMemo } from "react";

import { useMapsLibrary } from "@vis.gl/react-google-maps";

import { BANGLADESH_REGION_CODE, type LatLng } from "./config";

export type ReverseGeocodeResult = {
  address: string;
  placeId: string | null;
};

// Resolves a coordinate to a human-readable address using the Maps Geocoding
// service. Returns null when the geocoder is not ready, the lookup finds
// nothing, or the request fails — callers keep the raw coordinate in that case.
export function useReverseGeocode(language?: string) {
  const geocodingLibrary = useMapsLibrary("geocoding");

  const geocoder = useMemo(
    () => (geocodingLibrary ? new geocodingLibrary.Geocoder() : null),
    [geocodingLibrary],
  );

  const reverseGeocode = useCallback(
    async (point: LatLng): Promise<ReverseGeocodeResult | null> => {
      if (!geocoder) {
        return null;
      }

      try {
        const { results } = await geocoder.geocode({
          location: point,
          language,
          region: BANGLADESH_REGION_CODE,
        });

        const [first] = results;
        if (!first) {
          return null;
        }

        return { address: first.formatted_address, placeId: first.place_id ?? null };
      } catch {
        return null;
      }
    },
    [geocoder, language],
  );

  return { reverseGeocode, ready: geocoder !== null };
}
