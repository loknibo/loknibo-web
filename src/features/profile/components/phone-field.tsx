import { useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { OtpField } from "@/components/common/otp-field";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { formatCooldown, useCooldown, VERIFICATION_RESEND_COOLDOWN_MS } from "@/hooks/use-cooldown";

import { useRequestPhoneCode, useUpdatePhone, useVerifyPhoneCode } from "../hooks/use-profile";
import {
  useProfileServiceMessage,
  useProfileValidationMessage,
} from "../hooks/use-profile-messages";
import {
  type PhoneCodeFormValues,
  type PhoneContactFormValues,
  phoneCodeSchema,
  phoneContactSchema,
} from "../schemas";
import type { ContactVerification } from "../types";

import { ContactField, type ContactPanelControls } from "./contact-field";

const phoneInputId = "profile-phone";
const otpInputId = "profile-phone-otp";

function formatPhone(value: string): string {
  return value.startsWith("0") ? `+880 ${value.slice(1)}` : value;
}

type PhoneFieldProps = {
  phone: ContactVerification;
};

export function PhoneField({ phone }: PhoneFieldProps) {
  const { t } = useTranslation(["profile", "common"]);
  const displayValue = phone.value ? formatPhone(phone.value) : undefined;

  return (
    <ContactField
      copy={{
        add: t("profile:settings.phone.add"),
        change: t("profile:settings.phone.change"),
        unverified: t("profile:settings.status.unverified"),
        verify: t("profile:settings.phone.verify"),
        verifiedAnnouncement: t("profile:settings.phone.verifiedAnnouncement"),
      }}
      displayValue={displayValue}
      label={t("profile:settings.phone.label")}
      renderEdit={(controls) => <PhoneEditForm currentValue={phone.value} {...controls} />}
      renderVerify={(controls) => <PhoneVerifyPanel phone={phone.value ?? ""} {...controls} />}
      value={phone.value}
      verified={phone.verified}
    />
  );
}

function PhoneEditForm({
  currentValue,
  onCancel,
  onDone,
}: ContactPanelControls & { currentValue: string | null }) {
  const { t } = useTranslation(["profile", "common"]);
  const getValidationMessage = useProfileValidationMessage();
  const getServiceMessage = useProfileServiceMessage();
  const updatePhone = useUpdatePhone();
  const [serviceError, setServiceError] = useState<string | null>(null);

  const {
    formState: { errors },
    handleSubmit,
    register,
    setFocus,
  } = useForm<PhoneContactFormValues>({
    defaultValues: { phone: currentValue ?? "" },
    resolver: zodResolver(phoneContactSchema),
  });

  useEffect(() => {
    setFocus("phone");
  }, [setFocus]);

  const onSubmit = handleSubmit(async ({ phone }) => {
    setServiceError(null);

    try {
      await updatePhone.mutateAsync(phone);
      onDone();
    } catch (mutationError) {
      setServiceError(getServiceMessage(mutationError));
    }
  });

  const validationError = getValidationMessage(errors.phone?.message);

  return (
    <form
      className="flex flex-col gap-4 rounded-xl border border-border bg-muted/40 p-4"
      noValidate
      onSubmit={onSubmit}
    >
      <Field data-invalid={Boolean(validationError)}>
        <FieldLabel htmlFor={phoneInputId}>{t("profile:settings.phone.inputLabel")}</FieldLabel>
        <Input
          aria-describedby={`${phoneInputId}-hint`}
          aria-invalid={Boolean(validationError)}
          autoComplete="tel"
          className="bg-card sm:max-w-sm"
          id={phoneInputId}
          inputMode="tel"
          placeholder={t("profile:settings.phone.placeholder")}
          type="tel"
          {...register("phone")}
        />
        {validationError ? <FieldError>{validationError}</FieldError> : null}
        <p className="text-xs leading-5 text-muted-foreground" id={`${phoneInputId}-hint`}>
          {t("profile:settings.phone.editHint")}
        </p>
      </Field>
      {serviceError ? (
        <ErrorState
          dismissLabel={t("common:dismiss")}
          message={serviceError}
          onDismiss={() => setServiceError(null)}
        />
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button isLoading={updatePhone.isPending} size="sm" type="submit">
          {t("profile:settings.phone.continue")}
        </Button>
        <Button
          disabled={updatePhone.isPending}
          onClick={onCancel}
          size="sm"
          type="button"
          variant="ghost"
        >
          {t("common:cancel")}
        </Button>
      </div>
    </form>
  );
}

function PhoneVerifyPanel({ onCancel, onDone, phone }: ContactPanelControls & { phone: string }) {
  const { t } = useTranslation(["profile", "common"]);
  const getValidationMessage = useProfileValidationMessage();
  const getServiceMessage = useProfileServiceMessage();
  const requestCode = useRequestPhoneCode();
  const verifyCode = useVerifyPhoneCode();
  const [error, setError] = useState<string | null>(null);
  const requestedRef = useRef(false);
  const resendCooldown = useCooldown(VERIFICATION_RESEND_COOLDOWN_MS);
  const formattedPhone = formatPhone(phone);

  const {
    clearErrors,
    control,
    formState: { errors },
    handleSubmit,
    setValue,
  } = useForm<PhoneCodeFormValues>({
    defaultValues: { code: "" },
    resolver: zodResolver(phoneCodeSchema),
  });

  const sendCode = async () => {
    setError(null);

    try {
      await requestCode.mutateAsync();
      resendCooldown.start();
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  };

  // Send the first code when the panel opens; the ref guards against React
  // Strict Mode's double effect invocation. A fresh panel is mounted per
  // verification, so sending once on mount is intended.
  // biome-ignore lint/correctness/useExhaustiveDependencies: send exactly once when the panel mounts.
  useEffect(() => {
    if (requestedRef.current) {
      return;
    }

    requestedRef.current = true;
    void sendCode();
  }, []);

  const resend = async () => {
    setError(null);
    setValue("code", "");
    clearErrors("code");
    await sendCode();
  };

  const onSubmit = handleSubmit(async ({ code }) => {
    setError(null);

    try {
      await verifyCode.mutateAsync(code);
      onDone();
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  });

  const codeError = getValidationMessage(errors.code?.message);
  const isSending = requestCode.isPending;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted/40 p-4">
      <div className="flex gap-2.5">
        <Icon
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-foreground"
          icon={SmartPhone01Icon}
          strokeWidth={1.8}
        />
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          {isSending ? <Spinner className="size-4" /> : null}
          {t("profile:settings.phone.codeSent", { phone: formattedPhone })}
        </p>
      </div>
      <form className="flex flex-col gap-4" noValidate onSubmit={onSubmit}>
        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <OtpField
              align="start"
              error={codeError}
              id={otpInputId}
              label={t("profile:settings.phone.otpLabel")}
              name={field.name}
              onBlur={field.onBlur}
              onChange={(value) => {
                field.onChange(value);
                setError(null);
                clearErrors("code");
              }}
              onComplete={() => void onSubmit()}
              value={field.value}
            />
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
            disabled={verifyCode.isPending || resendCooldown.isActive}
            isLoading={requestCode.isPending}
            onClick={() => void resend()}
            size="sm"
            type="button"
            variant="outline"
            className="tabular-nums"
          >
            {resendCooldown.isActive
              ? t("profile:settings.phone.resendIn", {
                  time: formatCooldown(resendCooldown.secondsLeft),
                })
              : t("profile:settings.phone.resend")}
          </Button>
          <Button onClick={onCancel} size="sm" type="button" variant="ghost">
            {t("common:cancel")}
          </Button>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          {t("profile:settings.phone.devHint")}
        </p>
      </form>
    </div>
  );
}
