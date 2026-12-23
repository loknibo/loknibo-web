import { useCallback } from "react";

import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Password } from "@/components/ui/password";

import { useAuthReady } from "../hooks/use-auth-ready";

type AuthFieldProps = React.ComponentProps<typeof Input> & {
  description?: string;
  error?: string;
  id: string;
  label: string;
};

export function AuthField({ className, description, error, label, id, ...props }: AuthFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        {...props}
        aria-describedby={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
        aria-invalid={Boolean(error)}
        className={cn("h-11 rounded-xl bg-card px-3", className)}
        id={id}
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

const validationErrorKeys = {
  invalidEmail: "invalidEmail",
  invalidOtp: "invalidOtp",
  invalidResetToken: "invalidResetToken",
  nameTooShort: "nameTooShort",
  passwordLetterRequired: "passwordLetterRequired",
  passwordMismatch: "passwordMismatch",
  passwordNumberRequired: "passwordNumberRequired",
  passwordTooShort: "passwordTooShort",
  required: "required",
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
        className={cn("h-11 rounded-xl bg-card px-3", className)}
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
