import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { PagePlaceholder } from "@/components/common/page-placeholder";
import { Classic } from "@/components/loading-ui/classic";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { AuthField, AuthPasswordField, useValidationErrorMessage } from "./components/auth-fields";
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
    <AuthPageShell description={t("auth:login.description")} title={t("auth:login.title")}>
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
              placeholder={t("auth:login.emailPlaceholder")}
              type="email"
              {...register("email")}
            />
            <div>
              <AuthPasswordField
                autoComplete="current-password"
                error={getValidationErrorMessage(errors.password?.message)}
                id="login-password"
                label={t("auth:login.passwordLabel")}
                placeholder={t("auth:login.passwordPlaceholder")}
                {...register("password")}
              />
              <div className="mt-2 flex justify-end">
                <LocalizedLink
                  className="text-sm font-medium text-primary hover:underline"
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
            <Button
              className="w-full rounded-xl"
              disabled={!ready}
              isLoading={isSubmitting}
              type="submit"
            >
              {t("auth:login.submit")}
            </Button>
          </FieldGroup>
        </form>
        <AuthFooterLink prompt={t("auth:login.registerPrompt")} to="/auth/register">
          {t("auth:login.registerLink")}
        </AuthFooterLink>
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
        token: result.verificationToken,
      });
      await router.navigate({
        href: getLocalizedPath(`/auth/verify-email?${search.toString()}`, locale),
      });
    } catch (error) {
      setError("root", { message: getAuthErrorMessage(error) });
    }
  });

  return (
    <AuthPageShell description={t("auth:register.description")} title={t("auth:register.title")}>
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
              placeholder={t("auth:register.namePlaceholder")}
              {...register("name")}
            />
            <AuthField
              autoComplete="email"
              error={getValidationErrorMessage(errors.email?.message)}
              id="register-email"
              inputMode="email"
              label={t("auth:register.emailLabel")}
              placeholder={t("auth:register.emailPlaceholder")}
              type="email"
              {...register("email")}
            />
            <AuthPasswordField
              autoComplete="new-password"
              description={t("auth:register.passwordHint")}
              error={getValidationErrorMessage(errors.password?.message)}
              id="register-password"
              label={t("auth:register.passwordLabel")}
              placeholder={t("auth:register.passwordPlaceholder")}
              {...register("password")}
            />
            <AuthPasswordField
              autoComplete="new-password"
              error={getValidationErrorMessage(errors.confirmPassword?.message)}
              id="register-confirm-password"
              label={t("auth:register.confirmPasswordLabel")}
              placeholder={t("auth:register.confirmPasswordPlaceholder")}
              {...register("confirmPassword")}
            />
            {errors.root?.message && (
              <ErrorState
                dismissLabel={t("common:dismiss")}
                message={errors.root.message}
                onDismiss={() => clearErrors("root")}
              />
            )}
            <Button
              className="w-full rounded-xl"
              disabled={!ready}
              isLoading={isSubmitting}
              type="submit"
            >
              {t("auth:register.submit")}
            </Button>
          </FieldGroup>
        </form>
        <AuthFooterLink prompt={t("auth:register.loginPrompt")} to="/auth/login">
          {t("auth:register.loginLink")}
        </AuthFooterLink>
      </div>
    </AuthPageShell>
  );
}

type VerifyEmailPageProps = {
  email: string;
  token: string;
};

export function VerifyEmailPage({ email, token }: VerifyEmailPageProps) {
  const { t } = useTranslation(["auth", "common", "errors"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const ready = useAuthReady();
  const navigateAfterAuth = useAuthNavigation();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"resend" | "verify" | null>(null);
  const [resent, setResent] = useState(false);

  const verify = async () => {
    setError(null);
    setPending("verify");

    try {
      const result = await authService.verifyEmail({ token });
      await navigateAfterAuth(result.redirectTo);
    } catch (serviceError) {
      setError(getAuthErrorMessage(serviceError));
      setPending(null);
    }
  };

  const resend = async () => {
    setError(null);
    setPending("resend");

    try {
      await authService.resendVerification(email);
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
      title={t("auth:verifyEmail.title")}
    >
      <div className="space-y-5">
        <div className="rounded-2xl border border-border bg-muted/50 p-4 text-sm leading-6 text-muted-foreground">
          <p>{t("auth:verifyEmail.sentTo", { email: email || "you@example.com" })}</p>
          <p className="mt-2 text-xs">{t("auth:verifyEmail.mockHint")}</p>
        </div>
        {resent && (
          <p aria-live="polite" className="text-sm font-medium text-primary">
            {t("auth:verifyEmail.resent")}
          </p>
        )}
        {error && (
          <ErrorState
            dismissLabel={t("common:dismiss")}
            message={error}
            onDismiss={() => setError(null)}
          />
        )}
        <Button
          className="w-full rounded-xl"
          disabled={!ready || (pending !== null && pending !== "verify")}
          isLoading={pending === "verify"}
          onClick={() => void verify()}
          type="button"
        >
          {t("auth:verifyEmail.verify")}
        </Button>
        <Button
          className="w-full rounded-xl"
          disabled={!ready || (pending !== null && pending !== "resend")}
          isLoading={pending === "resend"}
          onClick={() => void resend()}
          type="button"
          variant="outline"
        >
          {t("auth:verifyEmail.resend")}
        </Button>
        <div className="text-center">
          <LocalizedLink
            className="text-sm font-medium text-primary hover:underline"
            to="/auth/register"
          >
            {t("auth:verifyEmail.changeEmail")}
          </LocalizedLink>
        </div>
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
      title={t("auth:forgotPassword.title")}
    >
      {submittedEmail ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-muted/50 p-5">
            <h2 className="font-semibold">{t("auth:forgotPassword.sentTitle")}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("auth:forgotPassword.sentDescription", { email: submittedEmail })}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">{t("auth:forgotPassword.mockHint")}</p>
          <LocalizedLink
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground"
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
              placeholder={t("auth:forgotPassword.emailPlaceholder")}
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
            <Button
              className="w-full rounded-xl"
              disabled={!ready}
              isLoading={isSubmitting}
              type="submit"
            >
              {t("auth:forgotPassword.submit")}
            </Button>
          </FieldGroup>
        </form>
      )}
      <div className="mt-7 text-center">
        <LocalizedLink
          className="text-sm font-medium text-primary hover:underline"
          to="/auth/login"
        >
          {t("auth:shared.backToLogin")}
        </LocalizedLink>
      </div>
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
          <div className="rounded-2xl border border-primary/20 bg-secondary/60 p-5">
            <h2 className="font-semibold">{t("auth:resetPassword.successTitle")}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("auth:resetPassword.successDescription")}
            </p>
          </div>
          <LocalizedLink
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground"
            to="/auth/login"
          >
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
              placeholder={t("auth:resetPassword.passwordPlaceholder")}
              {...register("password")}
            />
            <AuthPasswordField
              autoComplete="new-password"
              error={getValidationErrorMessage(errors.confirmPassword?.message)}
              id="reset-confirm-password"
              label={t("auth:resetPassword.confirmPasswordLabel")}
              placeholder={t("auth:resetPassword.confirmPasswordPlaceholder")}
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
            <Button
              className="w-full rounded-xl"
              disabled={!ready}
              isLoading={isSubmitting}
              type="submit"
            >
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
            <Classic aria-label={t("auth:googleCallback.loading")} className="mx-auto size-8" />
            <p className="text-sm font-medium">{t("auth:googleCallback.loading")}</p>
          </>
        )}
        {status === "success" && (
          <p className="rounded-2xl border border-primary/20 bg-secondary/60 p-5 text-sm font-medium text-primary">
            {t("auth:googleCallback.success")}
          </p>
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
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground"
                to="/auth/google/callback?scenario=success"
              >
                {t("auth:googleCallback.retry")}
              </LocalizedLink>
              <LocalizedLink
                className="inline-flex h-11 items-center justify-center rounded-xl border border-input bg-card px-5 text-sm font-medium"
                to="/auth/login"
              >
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
