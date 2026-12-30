import { createContext, use, useMemo, useState } from "react";

import { useProfileQuery } from "@/features/profile/hooks/use-profile";

import type { SeekerLocation } from "../types";

type SeekerLocationContextValue = {
  // The active discovery location: the manual override if set, otherwise the
  // account's saved address. Null when neither is available.
  location: SeekerLocation | null;
  // The saved-address label, so the UI can offer "use my saved address".
  savedLabel: string | null;
  setManualLocation: (label: string) => void;
  selectSavedLocation: () => void;
};

const SeekerLocationContext = createContext<SeekerLocationContextValue | null>(null);

function formatSavedLabel(area: string | undefined, city: string | undefined): string | null {
  const parts = [area, city].filter((part): part is string => Boolean(part ? part.trim() : false));
  return parts.length > 0 ? parts.join(", ") : null;
}

// Shared service-location state for the seeker workspace. It seeds from the
// account's saved address but keeps any change in memory only: it never writes
// back to the saved address (section 14). Discovery queries key on the active
// label, so changing location refreshes results across seeker routes.
export function SeekerLocationProvider({ children }: { children: React.ReactNode }) {
  const { data: profile } = useProfileQuery();
  const [override, setOverride] = useState<SeekerLocation | null>(null);

  const savedLabel = profile?.address
    ? formatSavedLabel(profile.address.area, profile.address.city)
    : null;

  const value = useMemo<SeekerLocationContextValue>(() => {
    const savedLocation: SeekerLocation | null = savedLabel
      ? { label: savedLabel, source: "saved" }
      : null;

    return {
      location: override ?? savedLocation,
      savedLabel,
      setManualLocation: (label: string) => {
        const trimmed = label.trim();
        setOverride(trimmed ? { label: trimmed, source: "manual" } : null);
      },
      selectSavedLocation: () => setOverride(null),
    };
  }, [override, savedLabel]);

  return <SeekerLocationContext value={value}>{children}</SeekerLocationContext>;
}

export function useSeekerLocation(): SeekerLocationContextValue {
  const value = use(SeekerLocationContext);

  if (!value) {
    throw new Error("useSeekerLocation must be used within a SeekerLocationProvider");
  }

  return value;
}
