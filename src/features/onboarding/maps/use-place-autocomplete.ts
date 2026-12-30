import { useCallback, useRef, useState } from "react";

import { useMapsLibrary } from "@vis.gl/react-google-maps";

import type { OnboardingGeoPoint } from "../types";

import {
  AUTOCOMPLETE_MIN_LENGTH,
  BANGLADESH_REGION_CODE,
  DHAKA_BIAS_RADIUS_METERS,
  DHAKA_CENTER,
} from "./config";

export type PlaceSuggestion = {
  placeId: string;
  primaryText: string;
  secondaryText: string;
};

export type AutocompleteStatus = "idle" | "loading" | "ready" | "empty" | "error";

export type SelectedPlace = Omit<OnboardingGeoPoint, "capturedAt">;

// Places Autocomplete (New) wrapper that renders through our own UI. Uses a
// session token so the typing + selection phases are billed as one session,
// and biases results toward Dhaka while restricting to Bangladesh.
export function usePlaceAutocomplete(language?: string) {
  const placesLibrary = useMapsLibrary("places");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [status, setStatus] = useState<AutocompleteStatus>("idle");

  const predictionsRef = useRef(new Map<string, google.maps.places.PlacePrediction>());
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const requestIdRef = useRef(0);

  const ensureSessionToken = useCallback(() => {
    if (!placesLibrary) {
      return undefined;
    }
    if (!sessionTokenRef.current) {
      sessionTokenRef.current = new placesLibrary.AutocompleteSessionToken();
    }
    return sessionTokenRef.current;
  }, [placesLibrary]);

  const search = useCallback(
    async (input: string) => {
      const trimmed = input.trim();

      if (!placesLibrary || trimmed.length < AUTOCOMPLETE_MIN_LENGTH) {
        predictionsRef.current.clear();
        requestIdRef.current += 1;
        setSuggestions([]);
        setStatus("idle");
        return;
      }

      requestIdRef.current += 1;
      const requestId = requestIdRef.current;
      setStatus("loading");

      try {
        const { suggestions: results } =
          await placesLibrary.AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input: trimmed,
            sessionToken: ensureSessionToken(),
            includedRegionCodes: [BANGLADESH_REGION_CODE],
            locationBias: { center: DHAKA_CENTER, radius: DHAKA_BIAS_RADIUS_METERS },
            language,
            region: BANGLADESH_REGION_CODE,
          });

        // Ignore a response that a newer query has already superseded.
        if (requestId !== requestIdRef.current) {
          return;
        }

        predictionsRef.current.clear();
        const mapped: PlaceSuggestion[] = [];

        for (const item of results) {
          const prediction = item.placePrediction;
          if (!prediction) {
            continue;
          }

          predictionsRef.current.set(prediction.placeId, prediction);
          mapped.push({
            placeId: prediction.placeId,
            primaryText: prediction.mainText?.text ?? prediction.text.text,
            secondaryText: prediction.secondaryText?.text ?? "",
          });
        }

        setSuggestions(mapped);
        setStatus(mapped.length === 0 ? "empty" : "ready");
      } catch {
        if (requestId !== requestIdRef.current) {
          return;
        }
        predictionsRef.current.clear();
        setSuggestions([]);
        setStatus("error");
      }
    },
    [placesLibrary, ensureSessionToken, language],
  );

  const selectPlace = useCallback(async (placeId: string): Promise<SelectedPlace | null> => {
    const prediction = predictionsRef.current.get(placeId);
    if (!prediction) {
      return null;
    }

    try {
      const place = prediction.toPlace();
      await place.fetchFields({ fields: ["location", "formattedAddress", "displayName"] });

      const { location } = place;
      if (!location) {
        return null;
      }

      return {
        latitude: location.lat(),
        longitude: location.lng(),
        address: place.formattedAddress ?? place.displayName ?? null,
        placeId: place.id,
      };
    } catch {
      return null;
    } finally {
      // Selecting a place concludes the billing session; the next search starts
      // a fresh one.
      sessionTokenRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    predictionsRef.current.clear();
    requestIdRef.current += 1;
    setSuggestions([]);
    setStatus("idle");
  }, []);

  return {
    suggestions,
    status,
    search,
    selectPlace,
    reset,
    ready: placesLibrary !== null,
  };
}
