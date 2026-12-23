import { useCallback } from "react";

import { cn } from "cn";
import { useTranslation } from "react-i18next";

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
        <div
          className="flex h-11 items-center overflow-hidden rounded-xl border border-input bg-card has-focus-visible:border-ring has-focus-visible:ring-1 has-focus-visible:ring-ring/50 data-[invalid=true]:border-destructive data-[invalid=true]:ring-3 data-[invalid=true]:ring-destructive/20"
          data-invalid={Boolean(error)}
        >
          <span className="shrink-0 border-e border-border px-3 text-sm font-medium text-muted-foreground">
            {prefix}
          </span>
          <Input
            {...props}
            aria-describedby={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
            aria-invalid={Boolean(error)}
            className={cn(
              "h-full rounded-none border-0 bg-transparent px-3 shadow-none focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent",
              className,
            )}
            id={id}
          />
        </div>
      ) : (
        <Input
          {...props}
          aria-describedby={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
          aria-invalid={Boolean(error)}
          className={cn("h-11 rounded-xl bg-card px-3", className)}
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
  invalidEmail: "invalidEmail",
  invalidOtp: "invalidOtp",
  invalidPhone: "invalidPhone",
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

type AuthPhoneFieldProps = Omit<
  AuthFieldProps,
  "autoComplete" | "inputMode" | "maxLength" | "prefix" | "type"
> & {
  autoComplete: "tel-national" | "username";
};

export function AuthPhoneField(props: AuthPhoneFieldProps) {
  return <AuthField {...props} inputMode="tel" maxLength={11} prefix="+880" type="tel" />;
}
