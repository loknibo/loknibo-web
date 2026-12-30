import { useEffect } from "react";

import { Map as GoogleMap, Marker, useMap } from "@vis.gl/react-google-maps";

import { type LatLng, SELECTED_MAP_ZOOM } from "../config";

type LocationMapProps = {
  position: LatLng;
  // The point the map should center on. Changes only on a fresh GPS/search
  // selection, never on a marker drag, so dragging does not re-pan the map.
  focus: LatLng;
  onPositionChange?: (position: LatLng) => void;
  ariaLabel: string;
  // When true the map is a static preview: no panning, zooming, clicking, or
  // marker dragging. Used by the profile address summary.
  readOnly?: boolean;
};

// Pans the map to a newly chosen focus point. Separated from the marker
// position so dragging the pin leaves the viewport under the user's control.
function MapRecenter({ focus }: { focus: LatLng }) {
  const map = useMap();

  useEffect(() => {
    map?.panTo(focus);
  }, [map, focus]);

  return null;
}

export function LocationMap({
  position,
  focus,
  onPositionChange,
  ariaLabel,
  readOnly = false,
}: LocationMapProps) {
  return (
    <figure className="m-0 h-64 w-full overflow-hidden rounded-xl border border-border">
      <figcaption className="sr-only">{ariaLabel}</figcaption>
      <GoogleMap
        className="size-full"
        clickableIcons={false}
        defaultCenter={focus}
        defaultZoom={SELECTED_MAP_ZOOM}
        disableDefaultUI
        gestureHandling={readOnly ? "none" : "greedy"}
        keyboardShortcuts={!readOnly}
        onClick={
          readOnly
            ? undefined
            : (event) => {
                const next = event.detail.latLng;
                if (next) {
                  onPositionChange?.({ lat: next.lat, lng: next.lng });
                }
              }
        }
        zoomControl={!readOnly}
      >
        <MapRecenter focus={focus} />
        <Marker
          draggable={!readOnly}
          onDragEnd={
            readOnly
              ? undefined
              : (event) => {
                  const next = event.latLng;
                  if (next) {
                    onPositionChange?.({ lat: next.lat(), lng: next.lng() });
                  }
                }
          }
          position={position}
        />
      </GoogleMap>
    </figure>
  );
}
