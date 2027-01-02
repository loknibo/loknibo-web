import { useCallback } from "react";

import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { PhoneNumberInput } from "@/components/common/phone-number-input";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Password } from "@/components/ui/password";

import { useAuthReady } from "../hooks/use-auth-ready";

export type AuthFieldProps = React.ComponentProps<typeof Input> & {
  description?: string;
  error?: string;
  id: string;
  label: string;
  prefix?: string;
};

export function AuthField({
  className,
  description,
  error,
  label,
  id,
  prefix,
  ...props
}: AuthFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {prefix ? (
        <PhoneNumberInput
          {...props}
          aria-describedby={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
          aria-invalid={Boolean(error)}
          className={className}
          id={id}
          prefix={prefix}
        />
      ) : (
        <Input
          {...props}
          aria-describedby={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
          aria-invalid={Boolean(error)}
          className={cn("bg-card px-3", className)}
          id={id}
        />
      )}
      {description && <FieldDescription id={descriptionId}>{description}</FieldDescription>}
      {error && (
        <FieldError id={errorId}>
          <span>{error}</span>
        </FieldError>
      )}
    </Field>
  );
}

const validationErrorKeys = {
  amountInvalid: "amountInvalid",
  amountRequired: "amountRequired",
  areaTooLong: "areaTooLong",
  areaTooShort: "areaTooShort",
  bioTooLong: "bioTooLong",
  businessNameRequired: "businessNameRequired",
  businessNameTooLong: "businessNameTooLong",
  chargeNameRequired: "chargeNameRequired",
  chargeNameTooLong: "chargeNameTooLong",
  chargeNoteTooLong: "chargeNoteTooLong",
  descriptionRequired: "descriptionRequired",
  descriptionTooLong: "descriptionTooLong",
  displayNameTooLong: "displayNameTooLong",
  // biome-ignore lint/security/noSecrets: validation message key, not a credential.
  displayNameTooShort: "displayNameTooShort",
  excludedTooLong: "excludedTooLong",
  experienceRange: "experienceRange",
  gigTitleTooLong: "gigTitleTooLong",
  gigTitleTooShort: "gigTitleTooShort",
  includedTooLong: "includedTooLong",
  invalidEmail: "invalidEmail",
  invalidOtp: "invalidOtp",
  invalidPhone: "invalidPhone",
  invalidResetToken: "invalidResetToken",
  modeRequired: "modeRequired",
  nameTooShort: "nameTooShort",
  passwordLetterRequired: "passwordLetterRequired",
  passwordMismatch: "passwordMismatch",
  passwordNumberRequired: "passwordNumberRequired",
  passwordTooShort: "passwordTooShort",
  priceRequired: "priceRequired",
  pricingModelRequired: "pricingModelRequired",
  providerTypeRequired: "providerTypeRequired",
  required: "required",
  serviceRequired: "serviceRequired",
  shortDescriptionRequired: "shortDescriptionRequired",
  shortDescriptionTooLong: "shortDescriptionTooLong",
  skillsTooLong: "skillsTooLong",
  teamSizeRange: "teamSizeRange",
  tooManyCharges: "tooManyCharges",
  tooManyServiceAreas: "tooManyServiceAreas",
  tooManyVariants: "tooManyVariants",
  variantDescriptionTooLong: "variantDescriptionTooLong",
  variantNameRequired: "variantNameRequired",
  variantNameTooLong: "variantNameTooLong",
  workStyleRequired: "workStyleRequired",
} as const;

export function useValidationErrorMessage() {
  const { t } = useTranslation("validation");

  return useCallback(
    (message: unknown) => {
      if (typeof message !== "string" || !(message in validationErrorKeys)) {
        return undefined;
      }

      return t(validationErrorKeys[message as keyof typeof validationErrorKeys]);
    },
    [t],
  );
}

export function AuthPasswordField(props: AuthFieldProps) {
  const { t } = useTranslation("auth");
  const ready = useAuthReady();
  const { className, description, error, id, label, ...inputProps } = props;
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Password
        {...inputProps}
        aria-describedby={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
        aria-invalid={Boolean(error)}
        className={cn("bg-card px-3", className)}
        hideLabel={t("shared.hidePassword")}
        id={id}
        showLabel={t("shared.showPassword")}
        toggleDisabled={!ready}
      />
      {description && <FieldDescription id={descriptionId}>{description}</FieldDescription>}
      {error && (
        <FieldError id={errorId}>
          <span>{error}</span>
        </FieldError>
      )}
    </Field>
  );
}

type AuthPhoneFieldProps = Omit<
  AuthFieldProps,
  "autoComplete" | "inputMode" | "maxLength" | "prefix" | "type"
> & {
  autoComplete: "tel-national" | "username";
};

export function AuthPhoneField(props: AuthPhoneFieldProps) {
  return <AuthField {...props} inputMode="tel" maxLength={20} prefix="+880" type="tel" />;
}
