import { useCallback, useEffect, useRef, useState } from "react";

import { Location01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";

import type { LatLng } from "../config";
import { useReverseGeocode } from "../use-reverse-geocode";

import { LocationMap } from "./location-map";

export type ResolvedGeoPoint = {
  latitude: number;
  longitude: number;
  address: string | null;
  placeId: string | null;
};

type MapPinEditorProps = {
  initialPoint: LatLng;
  initialAddress: string | null;
  initialPlaceId: string | null;
  language?: string;
  onResolved: (point: ResolvedGeoPoint) => void;
  ariaLabel: string;
};

function formatCoordinates(point: LatLng): string {
  return `${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`;
}

// Shows the chosen point on a map with a draggable pin and its resolved
// address. Dragging or tapping moves the pin and re-runs reverse geocoding.
// Remount (via a `key` on the parent) to seed a brand-new point.
export function MapPinEditor({
  initialPoint,
  initialAddress,
  initialPlaceId,
  language,
  onResolved,
  ariaLabel,
}: MapPinEditorProps) {
  const { t } = useTranslation("auth");
  const { reverseGeocode, ready } = useReverseGeocode(language);

  const [pin, setPin] = useState<LatLng>(initialPoint);
  const [address, setAddress] = useState<string | null>(initialAddress);
  const [placeId, setPlaceId] = useState<string | null>(initialPlaceId);
  const [geocoding, setGeocoding] = useState(false);

  // The map centers on this once; it never changes here, so dragging the pin
  // does not re-pan the viewport.
  const focusRef = useRef<LatLng>(initialPoint);
  const geocodeSeq = useRef(0);
  const autoTried = useRef(false);
  const onResolvedRef = useRef(onResolved);
  onResolvedRef.current = onResolved;

  const runGeocode = useCallback(
    async (point: LatLng) => {
      geocodeSeq.current += 1;
      const seq = geocodeSeq.current;
      setGeocoding(true);
      const result = await reverseGeocode(point);
      if (seq !== geocodeSeq.current) {
        return;
      }
      setGeocoding(false);
      setAddress(result?.address ?? null);
      setPlaceId(result?.placeId ?? null);
    },
    [reverseGeocode],
  );

  // Lift the current selection upward whenever it changes.
  useEffect(() => {
    onResolvedRef.current({ latitude: pin.lat, longitude: pin.lng, address, placeId });
  }, [pin, address, placeId]);

  // When no address came with the seed (e.g. a raw GPS fix), resolve one once
  // the geocoder is ready.
  useEffect(() => {
    if (initialAddress || autoTried.current || !ready) {
      return;
    }
    autoTried.current = true;
    void runGeocode(initialPoint);
  }, [ready, initialAddress, initialPoint, runGeocode]);

  const handlePositionChange = (next: LatLng) => {
    setPin(next);
    setPlaceId(null);
    void runGeocode(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <LocationMap
        ariaLabel={ariaLabel}
        focus={focusRef.current}
        onPositionChange={handlePositionChange}
        position={pin}
      />
      <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4">
        <Icon
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-brand-primary"
          icon={Location01Icon}
          strokeWidth={1.8}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium wrap-break-word text-foreground">
            {geocoding ? (
              <span className="flex items-center gap-2 text-muted-foreground">
                <Spinner className="size-4" />
                {t("onboarding.location.map.resolving")}
              </span>
            ) : (
              (address ?? formatCoordinates(pin))
            )}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("onboarding.location.map.adjust")}
          </p>
        </div>
      </div>
    </div>
  );
}
