import { useCallback, useState } from "react";

import { clearOnboardingDraft, readOnboardingDraft, writeOnboardingDraft } from "../draft-storage";
import type { OnboardingDraft, OnboardingLocation, OnboardingMode } from "../types";

export function useOnboardingDraft() {
  const [draft, setDraft] = useState<OnboardingDraft>(() => readOnboardingDraft());

  const setMode = useCallback((mode: OnboardingMode) => {
    setDraft((previous) => {
      const next: OnboardingDraft = { ...previous, mode };
      writeOnboardingDraft(next);
      return next;
    });
  }, []);

  const setLocation = useCallback((location: OnboardingLocation | null) => {
    setDraft((previous) => {
      const next: OnboardingDraft = { ...previous, location };
      writeOnboardingDraft(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    clearOnboardingDraft();
    setDraft({ mode: null, location: null });
  }, []);

  return { draft, setMode, setLocation, clear };
}
