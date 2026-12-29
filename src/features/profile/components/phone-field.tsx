import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

import { useRequestPhoneCode, useVerifyPhoneCode } from "../hooks/use-profile";
import {
  useProfileServiceMessage,
  useProfileValidationMessage,
} from "../hooks/use-profile-messages";
import { type PhoneCodeFormValues, phoneCodeSchema } from "../schemas";
import type { ContactVerification } from "../types";

import { ProfileFieldRow } from "./profile-field-row";
import { VerificationBadge } from "./verification-badge";

const otpInputId = "profile-phone-otp";
const otpSlotIndexes = [0, 1, 2, 3, 4, 5] as const;

function formatPhone(value: string): string {
  return value.startsWith("0") ? `+880 ${value.slice(1)}` : value;
}

type PhoneFieldProps = {
  phone: ContactVerification;
};

export function PhoneField({ phone }: PhoneFieldProps) {
  const { t } = useTranslation(["profile", "common"]);
  const getValidationMessage = useProfileValidationMessage();
  const getServiceMessage = useProfileServiceMessage();
  const requestCode = useRequestPhoneCode();
  const verifyCode = useVerifyPhoneCode();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formattedPhone = formatPhone(phone.value);

  const {
    clearErrors,
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
  } = useForm<PhoneCodeFormValues>({
    defaultValues: { code: "" },
    resolver: zodResolver(phoneCodeSchema),
  });

  const startVerification = async () => {
    setError(null);
    reset({ code: "" });

    try {
      await requestCode.mutateAsync();
      setOpen(true);
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  };

  const resend = async () => {
    setError(null);
    setValue("code", "");
    clearErrors("code");

    try {
      await requestCode.mutateAsync();
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  };

  const onSubmit = handleSubmit(async ({ code }) => {
    setError(null);

    try {
      await verifyCode.mutateAsync(code);
      setOpen(false);
      reset({ code: "" });
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  });

  const closePanel = () => {
    setOpen(false);
    setError(null);
    reset({ code: "" });
  };

  const codeError = getValidationMessage(errors.code?.message);

  return (
    <ProfileFieldRow
      footer={
        !phone.verified && open ? (
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex gap-2.5">
              <HugeiconsIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-foreground"
                icon={SmartPhone01Icon}
                strokeWidth={1.8}
              />
              <p className="text-sm text-muted-foreground">
                {t("profile:settings.phone.codeSent", { phone: formattedPhone })}
              </p>
            </div>
            <form className="flex flex-col gap-4" noValidate onSubmit={onSubmit}>
              <Controller
                control={control}
                name="code"
                render={({ field }) => (
                  <Field data-invalid={Boolean(codeError)}>
                    <FieldLabel htmlFor={otpInputId}>
                      {t("profile:settings.phone.otpLabel")}
                    </FieldLabel>
                    <InputOTP
                      aria-invalid={Boolean(codeError)}
                      autoComplete="one-time-code"
                      containerClassName="justify-start"
                      id={otpInputId}
                      inputMode="numeric"
                      maxLength={6}
                      name={field.name}
                      onBlur={field.onBlur}
                      onChange={(value) => {
                        field.onChange(value);
                        setError(null);
                        clearErrors("code");
                      }}
                      onComplete={() => void onSubmit()}
                      pattern={REGEXP_ONLY_DIGITS}
                      value={field.value}
                    >
                      <InputOTPGroup className="bg-card">
                        {otpSlotIndexes.map((slotIndex) => (
                          <InputOTPSlot
                            aria-invalid={Boolean(codeError)}
                            index={slotIndex}
                            key={slotIndex}
                          />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                    {codeError ? <FieldError>{codeError}</FieldError> : null}
                  </Field>
                )}
              />
              {error ? (
                <ErrorState
                  dismissLabel={t("common:dismiss")}
                  message={error}
                  onDismiss={() => setError(null)}
                />
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Button isLoading={verifyCode.isPending} size="sm" type="submit">
                  {t("profile:settings.phone.submit")}
                </Button>
                <Button
                  disabled={verifyCode.isPending}
                  isLoading={requestCode.isPending}
                  onClick={() => void resend()}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {t("profile:settings.phone.resend")}
                </Button>
                <Button onClick={closePanel} size="sm" type="button" variant="ghost">
                  {t("common:cancel")}
                </Button>
              </div>
              <p className="text-xs leading-5 text-muted-foreground">
                {t("profile:settings.phone.devHint")}
              </p>
            </form>
          </div>
        ) : null
      }
      label={t("profile:settings.phone.label")}
    >
      <div className="flex flex-col items-start gap-1.5 sm:items-end">
        <span className="text-sm text-foreground">{formattedPhone}</span>
        <div className="flex items-center gap-3">
          <VerificationBadge
            unverifiedLabel={t("profile:settings.status.unverified")}
            verified={phone.verified}
            verifiedLabel={t("profile:settings.status.verified")}
          />
          {!phone.verified && !open ? (
            <Button
              isLoading={requestCode.isPending}
              onClick={() => void startVerification()}
              size="sm"
              type="button"
              variant="outline"
            >
              {t("profile:settings.phone.verify")}
            </Button>
          ) : null}
        </div>
      </div>
      {phone.verified ? (
        <span className="sr-only" role="status">
          {t("profile:settings.phone.verifiedAnnouncement")}
        </span>
      ) : null}
    </ProfileFieldRow>
  );
}
