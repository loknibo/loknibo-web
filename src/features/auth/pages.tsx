import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckmarkCircle02Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Controller, useForm } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { PagePlaceholder } from "@/components/common/page-placeholder";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { AuthField, AuthPasswordField, useValidationErrorMessage } from "./components/auth-fields";
import { AuthDevNote, AuthNotice } from "./components/auth-notice";
import {
  AuthDivider,
  AuthFooterLink,
  AuthPageShell,
  useAuthErrorMessage,
} from "./components/auth-page-shell";
import { GoogleAuthButton } from "./components/google-auth-button";
import { useAuthNavigation } from "./hooks/use-auth-navigation";
import { useAuthReady } from "./hooks/use-auth-ready";
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
  type LoginFormValues,
  loginSchema,
  type RegisterFormValues,
  type ResetPasswordFormValues,
  registerSchema,
  resetPasswordSchema,
  type VerifyEmailFormValues,
  verifyEmailCodeSchema,
  verifyEmailRequestSchema,
} from "./schemas";
import { authService } from "./services/mock-auth-service";
import type { GoogleCallbackScenario } from "./types";

export function LoginPage() {
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const getValidationErrorMessage = useValidationErrorMessage();
  const ready = useAuthReady();
  const navigateAfterAuth = useAuthNavigation();
  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    clearErrors("root");

    try {
      const result = await authService.login(values);
      await navigateAfterAuth(result.redirectTo);
    } catch (error) {
      setError("root", { message: getAuthErrorMessage(error) });
    }
  });

  return (
    <AuthPageShell
      description={t("auth:login.description")}
      footer={
        <AuthFooterLink prompt={t("auth:login.registerPrompt")} to="/auth/register">
          {t("auth:login.registerLink")}
        </AuthFooterLink>
      }
      showSummary
      title={t("auth:login.title")}
    >
      <div className="space-y-6">
        <GoogleAuthButton labelKey="login.google" />
        <AuthDivider>{t("auth:shared.or")}</AuthDivider>
        <form noValidate onSubmit={onSubmit}>
          <FieldGroup>
            <AuthField
              autoComplete="email"
              error={getValidationErrorMessage(errors.email?.message)}
              id="login-email"
              inputMode="email"
              label={t("auth:login.emailLabel")}
              type="email"
              {...register("email")}
            />
            <div>
              <AuthPasswordField
                autoComplete="current-password"
                error={getValidationErrorMessage(errors.password?.message)}
                id="login-password"
                label={t("auth:login.passwordLabel")}
                {...register("password")}
              />
              <div className="mt-1 flex justify-end">
                <LocalizedLink
                  className="inline-flex min-h-9 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                  to="/auth/forgot-password"
                >
                  {t("auth:login.forgotPassword")}
                </LocalizedLink>
              </div>
            </div>
            {errors.root?.message && (
              <ErrorState
                dismissLabel={t("common:dismiss")}
                message={errors.root.message}
                onDismiss={() => clearErrors("root")}
              />
            )}
            <Button className="w-full" disabled={!ready} isLoading={isSubmitting} type="submit">
              {t("auth:login.submit")}
            </Button>
          </FieldGroup>
        </form>
      </div>
    </AuthPageShell>
  );
}

export function RegisterPage() {
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const getValidationErrorMessage = useValidationErrorMessage();
  const ready = useAuthReady();
  const locale = useLocale();
  const router = useRouter();
  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<RegisterFormValues>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    clearErrors("root");

    try {
      const result = await authService.register(values);
      const search = new URLSearchParams({
        email: result.email,
      });
      await router.navigate({
        href: getLocalizedPath(`/auth/verify-email?${search.toString()}`, locale),
      });
    } catch (error) {
      setError("root", { message: getAuthErrorMessage(error) });
    }
  });

  return (
    <AuthPageShell
      description={t("auth:register.description")}
      footer={
        <AuthFooterLink prompt={t("auth:register.loginPrompt")} to="/auth/login">
          {t("auth:register.loginLink")}
        </AuthFooterLink>
      }
      showSummary
      title={t("auth:register.title")}
    >
      <div className="space-y-6">
        <GoogleAuthButton labelKey="register.google" />
        <AuthDivider>{t("auth:shared.or")}</AuthDivider>
        <form noValidate onSubmit={onSubmit}>
          <FieldGroup>
            <AuthField
              autoComplete="name"
              error={getValidationErrorMessage(errors.name?.message)}
              id="register-name"
              label={t("auth:register.nameLabel")}
              {...register("name")}
            />
            <AuthField
              autoComplete="email"
              error={getValidationErrorMessage(errors.email?.message)}
              id="register-email"
              inputMode="email"
              label={t("auth:register.emailLabel")}
              type="email"
              {...register("email")}
            />
            <AuthPasswordField
              autoComplete="new-password"
              description={t("auth:register.passwordHint")}
              error={getValidationErrorMessage(errors.password?.message)}
              id="register-password"
              label={t("auth:register.passwordLabel")}
              {...register("password")}
            />
            <AuthPasswordField
              autoComplete="new-password"
              error={getValidationErrorMessage(errors.confirmPassword?.message)}
              id="register-confirm-password"
              label={t("auth:register.confirmPasswordLabel")}
              {...register("confirmPassword")}
            />
            {errors.root?.message && (
              <ErrorState
                dismissLabel={t("common:dismiss")}
                message={errors.root.message}
                onDismiss={() => clearErrors("root")}
              />
            )}
            <Button className="w-full" disabled={!ready} isLoading={isSubmitting} type="submit">
              {t("auth:register.submit")}
            </Button>
          </FieldGroup>
        </form>
      </div>
    </AuthPageShell>
  );
}

type VerifyEmailPageProps = {
  email: string;
};

const verificationCodeSlotIndexes = [0, 1, 2, 3, 4, 5] as const;

export function VerifyEmailPage({ email }: VerifyEmailPageProps) {
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const getValidationErrorMessage = useValidationErrorMessage();
  const ready = useAuthReady();
  const navigateAfterAuth = useAuthNavigation();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"resend" | "verify" | null>(null);
  const [resent, setResent] = useState(false);
  const {
    clearErrors,
    control,
    formState: { errors },
    handleSubmit,
    setValue,
  } = useForm<VerifyEmailFormValues>({
    defaultValues: {
      code: "",
    },
    resolver: zodResolver(verifyEmailCodeSchema),
  });

  const verify = handleSubmit(async ({ code }) => {
    setError(null);

    if (!verifyEmailRequestSchema.safeParse({ email }).success) {
      setError(t("validation:invalidEmail"));
      return;
    }

    setPending("verify");

    try {
      const result = await authService.verifyEmail({ code, email });
      await navigateAfterAuth(result.redirectTo);
    } catch (serviceError) {
      setError(getAuthErrorMessage(serviceError));
      setPending(null);
    }
  });

  const resend = async () => {
    setError(null);

    if (!verifyEmailRequestSchema.safeParse({ email }).success) {
      setError(t("validation:invalidEmail"));
      return;
    }

    setPending("resend");

    try {
      await authService.resendVerification(email);
      setValue("code", "");
      clearErrors("code");
      setResent(true);
    } catch (serviceError) {
      setError(getAuthErrorMessage(serviceError));
    } finally {
      setPending(null);
    }
  };

  return (
    <AuthPageShell
      description={t("auth:verifyEmail.description")}
      footer={
        <LocalizedLink
          className="font-medium text-primary underline-offset-4 hover:underline"
          to="/auth/register"
        >
          {t("auth:verifyEmail.changeEmail")}
        </LocalizedLink>
      }
      title={t("auth:verifyEmail.title")}
    >
      <div className="flex flex-col gap-5">
        <AuthNotice icon={Mail01Icon}>
          <p>
            <Trans
              components={{
                strong: <strong className="font-medium break-all text-foreground" />,
              }}
              i18nKey="verifyEmail.sentTo"
              ns="auth"
              t={t}
              values={{ email: email || "you@example.com" }}
            />
          </p>
          <p
            aria-live="polite"
            className="mt-2 font-medium text-primary empty:mt-0 motion-safe:animate-in motion-safe:fade-in-0"
          >
            {resent ? t("auth:verifyEmail.resent") : null}
          </p>
        </AuthNotice>
        <AuthDevNote>{t("auth:verifyEmail.mockHint")}</AuthDevNote>
        <form noValidate onSubmit={verify}>
          <FieldGroup>
            <Field data-invalid={Boolean(errors.code?.message)}>
              <FieldLabel htmlFor="verify-email-code">{t("auth:verifyEmail.codeLabel")}</FieldLabel>
              <Controller
                control={control}
                name="code"
                render={({ field }) => (
                  <InputOTP
                    {...field}
                    aria-describedby={
                      errors.code?.message
                        ? "verify-email-code-hint verify-email-code-error"
                        : "verify-email-code-hint"
                    }
                    aria-invalid={Boolean(errors.code?.message)}
                    autoComplete="one-time-code"
                    containerClassName="justify-center"
                    disabled={!ready || pending !== null}
                    id="verify-email-code"
                    inputMode="numeric"
                    maxLength={6}
                    onChange={(value) => {
                      field.onChange(value);
                      setError(null);
                      clearErrors("code");
                    }}
                    pattern={REGEXP_ONLY_DIGITS}
                  >
                    <InputOTPGroup className="gap-0 bg-card">
                      {verificationCodeSlotIndexes.map((slotIndex) => (
                        <InputOTPSlot
                          aria-invalid={Boolean(errors.code?.message)}
                          className="size-11 sm:size-12"
                          index={slotIndex}
                          key={slotIndex}
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                )}
              />
              <FieldDescription className="text-center" id="verify-email-code-hint">
                {t("auth:verifyEmail.codeHint")}
              </FieldDescription>
              {errors.code?.message && (
                <FieldError id="verify-email-code-error">
                  {getValidationErrorMessage(errors.code.message)}
                </FieldError>
              )}
            </Field>
            {error && (
              <ErrorState
                dismissLabel={t("common:dismiss")}
                message={error}
                onDismiss={() => setError(null)}
              />
            )}
            <div className="grid gap-3">
              <Button
                className="w-full"
                disabled={!ready || pending === "resend"}
                isLoading={pending === "verify"}
                type="submit"
              >
                {t("auth:verifyEmail.verify")}
              </Button>
              <Button
                className="w-full"
                disabled={!ready || pending === "verify"}
                isLoading={pending === "resend"}
                onClick={() => void resend()}
                type="button"
                variant="outline"
              >
                {t("auth:verifyEmail.resend")}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </div>
    </AuthPageShell>
  );
}

export function ForgotPasswordPage() {
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const getValidationErrorMessage = useValidationErrorMessage();
  const ready = useAuthReady();
  const locale = useLocale();

  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: "" },
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    clearErrors("root");

    try {
      await authService.requestPasswordReset({ email });
      setSubmittedEmail(email);
    } catch (error) {
      setError("root", { message: getAuthErrorMessage(error) });
    }
  });

  return (
    <AuthPageShell
      description={t("auth:forgotPassword.description")}
      footer={
        <LocalizedLink
          className="font-medium text-primary underline-offset-4 hover:underline"
          to="/auth/login"
        >
          {t("auth:shared.backToLogin")}
        </LocalizedLink>
      }
      title={t("auth:forgotPassword.title")}
    >
      {submittedEmail ? (
        <div className="space-y-5">
          <AuthNotice
            announce
            className="motion-safe:animate-in motion-safe:fade-in-0 duration-200"
            icon={Mail01Icon}
            title={t("auth:forgotPassword.sentTitle")}
          >
            <p>{t("auth:forgotPassword.sentDescription", { email: submittedEmail })}</p>
          </AuthNotice>
          <AuthDevNote>{t("auth:forgotPassword.mockHint")}</AuthDevNote>
          <LocalizedLink
            className={buttonVariants({ className: "w-full" })}
            to={getLocalizedPath("/auth/reset-password?token=loknibo-mock-reset", locale)}
          >
            {t("auth:forgotPassword.openMockReset")}
          </LocalizedLink>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit}>
          <FieldGroup>
            <AuthField
              autoComplete="email"
              error={getValidationErrorMessage(errors.email?.message)}
              id="forgot-password-email"
              inputMode="email"
              label={t("auth:forgotPassword.emailLabel")}
              type="email"
              {...register("email")}
            />
            {errors.root?.message && (
              <ErrorState
                dismissLabel={t("common:dismiss")}
                message={errors.root.message}
                onDismiss={() => clearErrors("root")}
              />
            )}
            <Button className="w-full" disabled={!ready} isLoading={isSubmitting} type="submit">
              {t("auth:forgotPassword.submit")}
            </Button>
          </FieldGroup>
        </form>
      )}
    </AuthPageShell>
  );
}

export function ResetPasswordPage({ token }: { token: string }) {
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const getValidationErrorMessage = useValidationErrorMessage();
  const ready = useAuthReady();
  const [success, setSuccess] = useState(false);
  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
  } = useForm<ResetPasswordFormValues>({
    defaultValues: {
      token,
      password: "",
      confirmPassword: "",
    },
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    clearErrors("root");

    try {
      await authService.resetPassword(values);
      setSuccess(true);
    } catch (error) {
      setError("root", { message: getAuthErrorMessage(error) });
    }
  });

  return (
    <AuthPageShell
      description={t("auth:resetPassword.description")}
      title={t("auth:resetPassword.title")}
    >
      {success ? (
        <div className="space-y-5">
          <AuthNotice
            announce
            className="motion-safe:animate-in motion-safe:fade-in-0 duration-200"
            icon={CheckmarkCircle02Icon}
            title={t("auth:resetPassword.successTitle")}
            tone="success"
          >
            <p>{t("auth:resetPassword.successDescription")}</p>
          </AuthNotice>
          <LocalizedLink className={buttonVariants({ className: "w-full" })} to="/auth/login">
            {t("auth:resetPassword.signIn")}
          </LocalizedLink>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit}>
          <FieldGroup>
            <AuthPasswordField
              autoComplete="new-password"
              description={t("auth:resetPassword.passwordHint")}
              error={getValidationErrorMessage(errors.password?.message)}
              id="reset-password"
              label={t("auth:resetPassword.passwordLabel")}
              {...register("password")}
            />
            <AuthPasswordField
              autoComplete="new-password"
              error={getValidationErrorMessage(errors.confirmPassword?.message)}
              id="reset-confirm-password"
              label={t("auth:resetPassword.confirmPasswordLabel")}
              {...register("confirmPassword")}
            />
            {errors.token?.message && (
              <ErrorState
                dismissLabel={t("common:dismiss")}
                message={t("validation:invalidResetToken")}
                onDismiss={() => clearErrors("token")}
              />
            )}
            {errors.root?.message && (
              <ErrorState
                dismissLabel={t("common:dismiss")}
                message={errors.root.message}
                onDismiss={() => clearErrors("root")}
              />
            )}
            <Button className="w-full" disabled={!ready} isLoading={isSubmitting} type="submit">
              {t("auth:resetPassword.submit")}
            </Button>
          </FieldGroup>
        </form>
      )}
    </AuthPageShell>
  );
}

export function GoogleCallbackPage({ scenario }: { scenario: GoogleCallbackScenario }) {
  const { t } = useTranslation(["auth", "common", "errors"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const navigateAfterAuth = useAuthNavigation();
  const started = useRef(false);
  const [status, setStatus] = useState<"error" | "loading" | "success">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) {
      return;
    }

    started.current = true;

    const complete = async () => {
      try {
        const result = await authService.completeGoogleCallback({ scenario });
        setStatus("success");
        await new Promise((resolve) => setTimeout(resolve, 450));
        await navigateAfterAuth(result.redirectTo);
      } catch (error) {
        setErrorMessage(getAuthErrorMessage(error));
        setStatus("error");
      }
    };

    void complete();
  }, [getAuthErrorMessage, navigateAfterAuth, scenario]);

  const title =
    scenario === "cancelled"
      ? t("auth:googleCallback.cancelledTitle")
      : t("auth:googleCallback.failureTitle");
  const description =
    scenario === "cancelled"
      ? t("auth:googleCallback.cancelledDescription")
      : t("auth:googleCallback.failureDescription");

  return (
    <AuthPageShell
      description={status === "error" ? description : t("auth:googleCallback.description")}
      title={status === "error" ? title : t("auth:googleCallback.title")}
    >
      <div aria-live="polite" className="space-y-5 text-center">
        {status === "loading" && (
          <>
            <Spinner aria-label={t("auth:googleCallback.loading")} className="mx-auto size-8" />
            <p className="text-sm font-medium">{t("auth:googleCallback.loading")}</p>
          </>
        )}
        {status === "success" && (
          <AuthNotice icon={CheckmarkCircle02Icon} tone="success">
            <p>{t("auth:googleCallback.success")}</p>
          </AuthNotice>
        )}
        {status === "error" && (
          <>
            {errorMessage && (
              <ErrorState
                dismissLabel={t("common:dismiss")}
                message={errorMessage}
                onDismiss={() => setErrorMessage(null)}
              />
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <LocalizedLink
                className={buttonVariants()}
                to="/auth/google/callback?scenario=success"
              >
                {t("auth:googleCallback.retry")}
              </LocalizedLink>
              <LocalizedLink className={buttonVariants({ variant: "outline" })} to="/auth/login">
                {t("auth:googleCallback.back")}
              </LocalizedLink>
            </div>
          </>
        )}
      </div>
    </AuthPageShell>
  );
}

export function OnboardingPage() {
  return <PagePlaceholder page="onboarding" />;
}
