import { useCallback } from "react";

import { useTranslation } from "react-i18next";

import { ProfileServiceError } from "../services/mock-profile-service";

const validationErrorKeys = {
  avatarSize: "avatarSize",
  avatarType: "avatarType",
  invalidEmail: "invalidEmail",
  invalidOtp: "invalidOtp",
  invalidPhone: "invalidPhone",
  nameRequired: "nameRequired",
  nameTooShort: "nameTooShort",
} as const;

type ValidationErrorKey = keyof typeof validationErrorKeys;

export function useProfileValidationMessage() {
  const { t } = useTranslation("profile");

  return useCallback(
    (message: unknown) => {
      if (typeof message !== "string" || !(message in validationErrorKeys)) {
        return undefined;
      }

      return t(`settings.errors.${validationErrorKeys[message as ValidationErrorKey]}`);
    },
    [t],
  );
}

const serviceErrorKeys = {
  INVALID_OR_EXPIRED_CODE: "codeExpired",
  INVALID_OR_EXPIRED_LINK: "linkExpired",
  NETWORK_ERROR: "network",
  PROFILE_UNAVAILABLE: "unavailable",
} as const;

export function useProfileServiceMessage() {
  const { t } = useTranslation("profile");

  return useCallback(
    (error: unknown) => {
      if (error instanceof ProfileServiceError && error.code in serviceErrorKeys) {
        return t(`settings.errors.${serviceErrorKeys[error.code]}`);
      }

      return t("settings.errors.generic");
    },
    [t],
  );
}
