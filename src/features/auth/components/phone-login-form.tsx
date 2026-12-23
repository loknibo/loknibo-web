import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { Controller, useForm } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";

import { useAuthNavigation } from "../hooks/use-auth-navigation";
import { useAuthReady } from "../hooks/use-auth-ready";
import {
  type PhoneLoginFormValues,
  phoneLoginSchema,
  type VerifyPhoneLoginFormValues,
  verifyPhoneLoginSchema,
} from "../schemas";
import { authService } from "../services/mock-auth-service";

import { AuthField, useValidationErrorMessage } from "./auth-fields";
import { AuthDevNote, AuthNotice } from "./auth-notice";
import { AuthOtpField } from "./auth-otp-field";
import { useAuthErrorMessage } from "./auth-page-shell";

export function PhoneLoginForm() {
  const { t } = useTranslation(["auth", "common", "validation"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const getValidationErrorMessage = useValidationErrorMessage();
  const navigateAfterAuth = useAuthNavigation();
  const ready = useAuthReady();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"request" | "resend" | "verify" | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const phoneForm = useForm<PhoneLoginFormValues>({
    defaultValues: {
      phone: "",
    },
    resolver: zodResolver(phoneLoginSchema),
  });
  const otpForm = useForm<VerifyPhoneLoginFormValues>({
    defaultValues: {
      code: "",
    },
    resolver: zodResolver(verifyPhoneLoginSchema),
  });

  const requestCode = phoneForm.handleSubmit(async (values) => {
    setError(null);
    setPending("request");

    try {
      await authService.requestPhoneLogin(values);
      setPhone(values.phone);
      otpForm.reset();
    } catch (serviceError) {
      setError(getAuthErrorMessage(serviceError));
    } finally {
      setPending(null);
    }
  });

  const verifyCode = otpForm.handleSubmit(async ({ code }) => {
    if (!phone) {
      setPhone(null);
      return;
    }

    setError(null);
    setPending("verify");

    try {
      const result = await authService.verifyPhoneLogin({ code, phone });
      await navigateAfterAuth(result.redirectTo);
    } catch (serviceError) {
      setError(getAuthErrorMessage(serviceError));
      setPending(null);
    }
  });

  const resendCode = async () => {
    if (!phone) {
      return;
    }

    setError(null);
    setPending("resend");

    try {
      await authService.requestPhoneLogin({ phone });
      otpForm.reset();
      setResent(true);
    } catch (serviceError) {
      setError(getAuthErrorMessage(serviceError));
    } finally {
      setPending(null);
    }
  };

  if (!phone) {
    return (
      <form noValidate onSubmit={requestCode}>
        <FieldGroup>
          <AuthField
            autoComplete="tel-national"
            description={t("auth:login.phoneHint")}
            error={getValidationErrorMessage(phoneForm.formState.errors.phone?.message)}
            id="login-phone"
            inputMode="tel"
            label={t("auth:login.phoneLabel")}
            maxLength={11}
            prefix="+880"
            type="tel"
            {...phoneForm.register("phone")}
          />
          {error && (
            <ErrorState
              dismissLabel={t("common:dismiss")}
              message={error}
              onDismiss={() => setError(null)}
            />
          )}
          <Button
            className="w-full"
            disabled={!ready}
            isLoading={pending === "request"}
            type="submit"
          >
            {t("auth:login.sendCode")}
          </Button>
        </FieldGroup>
      </form>
    );
  }

  const internationalPhone = `+880${phone.slice(1)}`;

  return (
    <div className="flex flex-col gap-5">
      <AuthNotice icon={SmartPhone01Icon}>
        <p>
          <Trans
            components={{
              strong: <strong className="font-medium text-foreground" />,
            }}
            i18nKey="login.phoneCodeSent"
            ns="auth"
            t={t}
            values={{ phone: internationalPhone }}
          />
        </p>
        <p aria-live="polite" className="mt-2 font-medium text-primary empty:mt-0">
          {resent ? t("auth:login.phoneCodeResent") : null}
        </p>
      </AuthNotice>
      <AuthDevNote>{t("auth:login.phoneMockHint")}</AuthDevNote>
      <form noValidate onSubmit={verifyCode}>
        <FieldGroup>
          <Controller
            control={otpForm.control}
            name="code"
            render={({ field }) => (
              <AuthOtpField
                disabled={!ready || pending !== null}
                error={getValidationErrorMessage(otpForm.formState.errors.code?.message)}
                hint={t("auth:login.phoneCodeHint")}
                id="login-phone-code"
                label={t("auth:login.phoneCodeLabel")}
                name={field.name}
                onBlur={field.onBlur}
                onChange={(value) => {
                  field.onChange(value);
                  setError(null);
                  otpForm.clearErrors("code");
                }}
                value={field.value}
              />
            )}
          />
          {error && (
            <ErrorState
              dismissLabel={t("common:dismiss")}
              message={error}
              onDismiss={() => setError(null)}
            />
          )}
          <Button
            className="w-full"
            disabled={!ready || pending === "resend"}
            isLoading={pending === "verify"}
            type="submit"
          >
            {t("auth:login.verifyPhone")}
          </Button>
          <Button
            className="w-full"
            disabled={!ready || pending === "verify"}
            isLoading={pending === "resend"}
            onClick={() => void resendCode()}
            type="button"
            variant="outline"
          >
            {t("auth:login.resendPhoneCode")}
          </Button>
          <Button
            className="w-full"
            disabled={pending !== null}
            onClick={() => {
              setPhone(null);
              setError(null);
              setResent(false);
            }}
            type="button"
            variant="link"
          >
            {t("auth:login.changePhone")}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
