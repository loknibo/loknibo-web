import { useCallback, useState } from "react";

import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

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
        className={cn("h-11 rounded-xl bg-background/50 px-3", className)}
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
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <AuthField {...props} className="pr-20" type={visible ? "text" : "password"} />
      <Button
        aria-label={t(visible ? "shared.hidePassword" : "shared.showPassword")}
        className="absolute top-[1.55rem] right-1.5 h-8 px-2 text-xs"
        disabled={!ready}
        onClick={() => setVisible((current) => !current)}
        type="button"
        variant="ghost"
      >
        {t(visible ? "shared.hidePassword" : "shared.showPassword")}
      </Button>
    </div>
  );
}
