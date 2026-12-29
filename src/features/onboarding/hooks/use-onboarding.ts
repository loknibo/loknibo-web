import { useMutation } from "@tanstack/react-query";
import { useCallback } from "react";

import { useTranslation } from "react-i18next";

import type { OnboardingServiceError } from "../services/mock-onboarding-service";
import { onboardingService } from "../services/mock-onboarding-service";
import type { OnboardingCompleteInput } from "../types";

export function useCompleteOnboarding() {
  return useMutation({
    mutationFn: (input: OnboardingCompleteInput) => onboardingService.complete(input),
  });
}

const onboardingErrorKeys = {
  DUPLICATE_PHONE: "onboarding.errors.DUPLICATE_PHONE",
  INVALID_LOCATION: "onboarding.errors.INVALID_LOCATION",
  NETWORK_ERROR: "onboarding.errors.NETWORK_ERROR",
  ONBOARDING_UNAVAILABLE: "onboarding.errors.ONBOARDING_UNAVAILABLE",
  SERVER_ERROR: "onboarding.errors.SERVER_ERROR",
  STEP_CONFLICT: "onboarding.errors.STEP_CONFLICT",
  UNAUTHORIZED: "onboarding.errors.UNAUTHORIZED",
} as const;

export function useOnboardingErrorMessage() {
  const { t } = useTranslation(["auth", "errors"]);

  return useCallback(
    (error: unknown): string => {
      if (error && typeof error === "object" && "code" in error) {
        const code = (error as OnboardingServiceError).code;
        const key = onboardingErrorKeys[code as keyof typeof onboardingErrorKeys];

        if (key) {
          return t(`auth:${key}`);
        }
      }

      return t("errors:unknown");
    },
    [t],
  );
}
