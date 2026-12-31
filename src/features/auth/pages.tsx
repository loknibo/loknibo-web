import { useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckmarkCircle02Icon, Mail01Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { Controller, useForm } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { OtpField } from "@/components/common/otp-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { formatCooldown, useCooldown, VERIFICATION_RESEND_COOLDOWN_MS } from "@/hooks/use-cooldown";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { useAuthFormDraft } from "./auth-form-draft";
import {
  resolvePrimaryLoginMethod,
  useAuthMethodPreference,
  writeAuthMethodPreference,
} from "./auth-method-preference";
import {
  AuthField,
  AuthPasswordField,
  AuthPhoneField,
  useValidationErrorMessage,
} from "./components/auth-fields";
import { AuthDevNote, AuthNotice } from "./components/auth-notice";
import { AuthOtherOptions } from "./components/auth-other-options";
import { AuthFooterLink, AuthPageShell, useAuthErrorMessage } from "./components/auth-page-shell";
import { GoogleAuthButton } from "./components/google-auth-button";
import { useAuthNavigation, useCompleteAuthentication } from "./hooks/use-auth-navigation";
import { useAuthReady } from "./hooks/use-auth-ready";
import { useReturnTo, useReturnToSearch, withReturnTo } from "./return-to";
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
  type LoginFormValues,
  loginSchema,
  type RegisterFormValues,
  type ResetPasswordFormValues,
  registerSchema,
  resetPasswordSchema,
  type VerificationCodeFormValues,
  verificationCodeSchema,
} from "./schemas";
import { authService } from "./services/mock-auth-service";
import type {
  AuthMethod,
  CredentialAuthMethod,
  GoogleCallbackScenario,
  VerificationChallenge,
  VerificationPurpose,
} from "./types";
import { readVerificationChallenge } from "./verification-state";

type LoginPageProps = {
  method?: AuthMethod;
};

export function LoginPage({ method: searchMethod }: LoginPageProps) {
  const returnTo = useReturnTo();
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const ready = useAuthReady();
  const preference = useAuthMethodPreference();
  const locale = useLocale();
  const router = useRouter();
  const location = useRouterState({ select: (state) => state.location });
  const [pending, setPending] = useState(false);
  const [focusMethod, setFocusMethod] = useState<CredentialAuthMethod | null>(null);
  const primaryMethod = resolvePrimaryLoginMethod(searchMethod, preference);

  const selectMethod = (method: AuthMethod) => {
    if (method === "google") {
      setPending(true);
      void router
        .navigate({
          href: getLocalizedPath(
            withReturnTo("/auth/google/callback?scenario=success", returnTo),
            locale,
          ),
        })
        .finally(() => setPending(false));
      return;
    }

    setFocusMethod(method);
    const currentUrl = new URL(location.href, "https://loknibo.test");
    currentUrl.searchParams.set("method", method);
    void router.navigate({
      href: getLocalizedPath(
        `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`,
        locale,
      ),
      replace: true,
    });
  };

  return (
    <AuthPageShell
      footer={
        <AuthFooterLink prompt={t("auth:login.registerPrompt")} to="/auth/register">
          {t("auth:login.registerLink")}
        </AuthFooterLink>
      }
      showSummary
      title={t("auth:login.title")}
      showTerms
    >
      <div className="space-y-6">
        {primaryMethod === undefined ? (
          <LoginMethodSkeleton />
        ) : primaryMethod === "google" ? (
          <GoogleAuthButton
            disabled={pending}
            labelKey="login.google"
            onPendingChange={setPending}
          />
        ) : (
          <CredentialLoginForm
            focusIdentifier={focusMethod === primaryMethod}
            key={primaryMethod}
            method={primaryMethod}
            onIdentifierFocused={() => setFocusMethod(null)}
            onPendingChange={setPending}
          />
        )}
        {primaryMethod && (
          <div className="flex w-full justify-center flex-col">
            <AuthOtherOptions
              disabled={!ready || pending}
              onSelect={selectMethod}
              primaryMethod={primaryMethod}
              purpose="login"
            />
          </div>
        )}
      </div>
    </AuthPageShell>
  );
}

function LoginMethodSkeleton() {
  const { t } = useTranslation("auth");

  return (
    <div aria-busy="true" className="min-h-48 space-y-4" role="status">
      <span className="sr-only">{t("login.loading")}</span>
      <Skeleton className="h-9 w-full rounded-xl" />
      <Skeleton className="h-9 w-full rounded-xl" />
      <Skeleton className="h-9 w-full rounded-xl" />
    </div>
  );
}

type CredentialLoginFormProps = {
  focusIdentifier: boolean;
  method: CredentialAuthMethod;
  onIdentifierFocused: () => void;
  onPendingChange: (pending: boolean) => void;
};

function CredentialLoginForm({
  focusIdentifier,
  method,
  onIdentifierFocused,
  onPendingChange,
}: CredentialLoginFormProps) {
  const returnTo = useReturnTo();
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
    setFocus,
  } = useForm<LoginFormValues>({
    defaultValues: {
      method,
      email: "",
      phone: "",
      password: "",
    },
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (!focusIdentifier || !ready) {
      return;
    }

    setFocus(method);
    onIdentifierFocused();
  }, [focusIdentifier, method, onIdentifierFocused, ready, setFocus]);

  const onSubmit = handleSubmit(async (values) => {
    clearErrors("root");
    onPendingChange(true);

    try {
      const challenge = await authService.startPasswordLogin({
        method,
        identifier: method === "phone" ? values.phone : values.email,
        password: values.password,
      });
      await router.navigate({
        href: getLocalizedPath(
          withReturnTo(
            `/auth/verify?method=${challenge.method}&purpose=${challenge.purpose}`,
            returnTo,
          ),
          locale,
        ),
        state: { authVerification: challenge },
      });
    } catch (error) {
      setError("root", { message: getAuthErrorMessage(error, { method }) });
    } finally {
      onPendingChange(false);
    }
  });

  const identifierError =
    method === "phone"
      ? getValidationErrorMessage(errors.phone?.message)
      : getValidationErrorMessage(errors.email?.message);

  return (
    <form noValidate onSubmit={onSubmit}>
      <FieldGroup>
        {method === "phone" ? (
          <AuthPhoneField
            autoComplete="username"
            error={identifierError}
            id="login-phone"
            label={t("auth:login.phoneLabel")}
            {...register("phone")}
          />
        ) : (
          <AuthField
            autoComplete="email"
            error={identifierError}
            id="login-email"
            inputMode="email"
            label={t("auth:login.emailLabel")}
            type="email"
            {...register("email")}
          />
        )}
        <div>
          <AuthPasswordField
            autoComplete="current-password"
            error={getValidationErrorMessage(errors.password?.message)}
            id="login-password"
            label={t("auth:login.passwordLabel")}
            {...register("password")}
          />
          {method === "email" && (
            <div className="mt-1 flex justify-end">
              <LocalizedLink
                className="inline-flex items-center py-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
                to="/auth/forgot-password"
              >
                {t("auth:login.forgotPassword")}
              </LocalizedLink>
            </div>
          )}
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
  );
}

type RegisterPageProps = {
  method?: CredentialAuthMethod;
};

export function RegisterPage({ method: requestedMethod }: RegisterPageProps) {
  const returnTo = useReturnTo();
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const getValidationErrorMessage = useValidationErrorMessage();
  const ready = useAuthReady();
  const locale = useLocale();
  const router = useRouter();
  const location = useRouterState({ select: (state) => state.location });
  const [googlePending, setGooglePending] = useState(false);
  const [focusMethod, setFocusMethod] = useState<CredentialAuthMethod | null>(null);
  const { clearRegisterDraft, readRegisterDraft, writeRegisterDraft } = useAuthFormDraft();
  const [initialValues] = useState<RegisterFormValues>(() => {
    const draft = readRegisterDraft();

    return {
      method: requestedMethod ?? draft?.method ?? "phone",
      name: draft?.name ?? "",
      phone: draft?.phone ?? "",
      email: draft?.email ?? "",
      password: draft?.password ?? "",
    };
  });
  const {
    clearErrors,
    formState: { errors, isSubmitting },
    getValues,
    handleSubmit,
    register,
    setError,
    setFocus,
    setValue,
    watch,
  } = useForm<RegisterFormValues>({
    defaultValues: initialValues,
    resolver: zodResolver(registerSchema),
  });
  const method = watch("method");

  useEffect(() => {
    const subscription = watch(() => writeRegisterDraft(getValues()));

    return () => subscription.unsubscribe();
  }, [getValues, watch, writeRegisterDraft]);

  useEffect(() => {
    if (!focusMethod || !ready || focusMethod !== method) {
      return;
    }

    setFocus(focusMethod);
    setFocusMethod(null);
  }, [focusMethod, method, ready, setFocus]);

  const onSubmit = handleSubmit(async (values) => {
    clearErrors("root");

    try {
      const challenge = await authService.register({
        method,
        name: values.name,
        identifier: method === "phone" ? values.phone : values.email,
        password: values.password,
      });
      await router.navigate({
        href: getLocalizedPath(
          withReturnTo(
            `/auth/verify?method=${challenge.method}&purpose=${challenge.purpose}`,
            returnTo,
          ),
          locale,
        ),
        state: { authVerification: challenge },
      });
      clearRegisterDraft();
    } catch (error) {
      setError("root", { message: getAuthErrorMessage(error, { method }) });
    }
  });

  const selectMethod = (selectedMethod: AuthMethod) => {
    if (selectedMethod === "google") {
      setGooglePending(true);
      void router
        .navigate({
          href: getLocalizedPath(
            withReturnTo("/auth/google/callback?scenario=success", returnTo),
            locale,
          ),
        })
        .finally(() => setGooglePending(false));
      return;
    }

    setValue("method", selectedMethod);
    setFocusMethod(selectedMethod);
    clearErrors(["email", "phone"]);
    clearErrors("root");
    const currentUrl = new URL(location.href, "https://loknibo.test");
    currentUrl.searchParams.set("method", selectedMethod);
    void router.navigate({
      href: getLocalizedPath(
        `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`,
        locale,
      ),
      replace: true,
    });
  };

  return (
    <AuthPageShell
      footer={
        <AuthFooterLink prompt={t("auth:register.loginPrompt")} to="/auth/login">
          {t("auth:register.loginLink")}
        </AuthFooterLink>
      }
      showSummary
      title={t("auth:register.title")}
      showTerms
    >
      <form noValidate onSubmit={onSubmit}>
        <FieldGroup>
          <AuthField
            autoComplete="name"
            error={getValidationErrorMessage(errors.name?.message)}
            id="register-name"
            label={t("auth:register.nameLabel")}
            {...register("name")}
          />
          {method === "phone" ? (
            <AuthPhoneField
              autoComplete="tel-national"
              error={getValidationErrorMessage(errors.phone?.message)}
              id="register-phone"
              label={t("auth:register.phoneLabel")}
              {...register("phone")}
            />
          ) : (
            <AuthField
              autoComplete="email"
              error={getValidationErrorMessage(errors.email?.message)}
              id="register-email"
              inputMode="email"
              label={t("auth:register.emailLabel")}
              type="email"
              {...register("email")}
            />
          )}
          <AuthPasswordField
            autoComplete="new-password"
            description={t("auth:register.passwordHint")}
            error={getValidationErrorMessage(errors.password?.message)}
            id="register-password"
            label={t("auth:register.passwordLabel")}
            {...register("password")}
          />
          {errors.root?.message && (
            <ErrorState
              dismissLabel={t("common:dismiss")}
              message={errors.root.message}
              onDismiss={() => clearErrors("root")}
            />
          )}
          <Button
            className="w-full"
            disabled={!ready || googlePending}
            isLoading={isSubmitting}
            type="submit"
          >
            {t("auth:register.submit")}
          </Button>
          <div className="flex w-full justify-center flex-col">
            <AuthOtherOptions
              disabled={!ready || isSubmitting || googlePending}
              onSelect={selectMethod}
              primaryMethod={method}
              purpose="register"
            />
          </div>
        </FieldGroup>
      </form>
    </AuthPageShell>
  );
}

type VerifyPageProps = {
  method?: CredentialAuthMethod;
  purpose?: VerificationPurpose;
};

export function VerifyPage({ method, purpose }: VerifyPageProps) {
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const ready = useAuthReady();
  const location = useRouterState({ select: (state) => state.location });
  const challenge = readVerificationChallenge(location.state?.authVerification, method, purpose);

  if (!ready) {
    return (
      <AuthPageShell
        description={
          purpose === "login"
            ? t("auth:verify.loginDescription")
            : t("auth:verify.registerDescription")
        }
        title={method === "phone" ? t("auth:verify.phoneTitle") : t("auth:verify.emailTitle")}
      >
        <VerificationLoadingSkeleton />
      </AuthPageShell>
    );
  }

  if (!challenge) {
    return <VerificationRecovery method={method} purpose={purpose} />;
  }

  return <VerificationForm challenge={challenge} />;
}

function VerificationLoadingSkeleton() {
  const { t } = useTranslation("auth");

  return (
    <div aria-busy="true" className="min-h-80 space-y-5" role="status">
      <span className="sr-only">{t("verify.loading")}</span>
      <Skeleton className="h-20 w-full rounded-xl" />
      <Skeleton className="h-9 w-full rounded-lg" />
      <Skeleton className="h-9 w-full rounded-xl" />
      <Skeleton className="h-9 w-full rounded-full" />
    </div>
  );
}

function VerificationForm({ challenge }: { challenge: VerificationChallenge }) {
  const returnSearch = useReturnToSearch();
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const getValidationErrorMessage = useValidationErrorMessage();
  const completeAuthentication = useCompleteAuthentication();
  const otpRef = useRef<HTMLInputElement>(null);
  const focusOtpAfterPending = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"resend" | "verify" | null>(null);
  const [resent, setResent] = useState(false);
  const resendCooldown = useCooldown(VERIFICATION_RESEND_COOLDOWN_MS);
  const {
    clearErrors,
    control,
    formState: { errors },
    handleSubmit,
    setValue,
  } = useForm<VerificationCodeFormValues>({
    defaultValues: { code: "" },
    resolver: zodResolver(verificationCodeSchema),
  });
  const destination =
    challenge.method === "phone" ? `+880${challenge.identifier.slice(1)}` : challenge.identifier;
  // biome-ignore lint/security/noSecrets: Translation keys are not credentials.
  const verifyAndSignInKey = "auth:verify.verifyAndSignIn";
  const verifyLabel =
    challenge.purpose === "login"
      ? t(verifyAndSignInKey)
      : challenge.method === "phone"
        ? t("auth:verify.verifyPhone")
        : t("auth:verify.verifyEmail");

  useEffect(() => {
    if (pending !== null || !focusOtpAfterPending.current) {
      return;
    }

    focusOtpAfterPending.current = false;
    const animationFrame = requestAnimationFrame(() => otpRef.current?.focus());
    return () => cancelAnimationFrame(animationFrame);
  }, [pending]);

  // The code is dispatched on the previous step, so the resend action begins
  // its cooldown as soon as this screen mounts.
  useEffect(() => {
    resendCooldown.start();
  }, [resendCooldown.start]);

  const verify = handleSubmit(async ({ code }) => {
    setError(null);
    setPending("verify");

    try {
      const result = await authService.verifyCode({ ...challenge, code });
      await completeAuthentication(challenge.method, result.redirectTo);
    } catch (serviceError) {
      setError(getAuthErrorMessage(serviceError, { method: challenge.method }));
      focusOtpAfterPending.current = true;
      setPending(null);
    }
  });

  const resend = async () => {
    setError(null);
    setResent(false);
    setPending("resend");

    try {
      await authService.resendCode(challenge);
      setValue("code", "");
      clearErrors("code");
      setResent(true);
      resendCooldown.start();
    } catch (serviceError) {
      setError(getAuthErrorMessage(serviceError, { method: challenge.method }));
    } finally {
      focusOtpAfterPending.current = true;
      setPending(null);
    }
  };

  return (
    <AuthPageShell
      description={
        challenge.purpose === "login"
          ? t("auth:verify.loginDescription")
          : t("auth:verify.registerDescription")
      }
      footer={
        <LocalizedLink
          className="inline-flex items-center py-2 font-medium text-primary underline-offset-4 hover:underline"
          search={returnSearch}
          to={`/auth/${challenge.purpose === "login" ? "login" : "register"}?method=${challenge.method}`}
        >
          {challenge.method === "phone"
            ? t("auth:verify.changePhone")
            : t("auth:verify.changeEmail")}
        </LocalizedLink>
      }
      title={
        challenge.method === "phone" ? t("auth:verify.phoneTitle") : t("auth:verify.emailTitle")
      }
    >
      <div className="flex flex-col gap-5">
        <AuthNotice icon={challenge.method === "phone" ? SmartPhone01Icon : Mail01Icon}>
          <p>
            <Trans
              components={{
                strong: <strong className="font-medium break-all text-foreground" />,
              }}
              i18nKey="verify.sentTo"
              ns="auth"
              t={t}
              values={{ destination }}
            />
          </p>
          {resent ? (
            <p
              aria-live="polite"
              className="mt-2 font-medium text-primary empty:mt-0"
              role="status"
            >
              {t("auth:verify.resent")}
            </p>
          ) : null}
        </AuthNotice>
        <AuthDevNote>{t("auth:verify.mockHint")}</AuthDevNote>
        <form noValidate onSubmit={verify}>
          <FieldGroup>
            <Controller
              control={control}
              name="code"
              render={({ field }) => (
                <OtpField
                  autoFocus
                  disabled={pending !== null}
                  error={getValidationErrorMessage(errors.code?.message)}
                  id="verify-code"
                  label={t("auth:verify.codeLabel")}
                  name={field.name}
                  onBlur={field.onBlur}
                  ref={otpRef}
                  onComplete={verify}
                  onChange={(value) => {
                    field.onChange(value);
                    setError(null);
                    clearErrors("code");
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
            <div className="grid gap-3">
              <Button
                className="w-full"
                disabled={pending === "resend"}
                isLoading={pending === "verify"}
                type="submit"
              >
                {verifyLabel}
              </Button>
              <Button
                className="w-full"
                disabled={pending === "verify" || resendCooldown.isActive}
                isLoading={pending === "resend"}
                onClick={() => void resend()}
                type="button"
                variant="outline"
              >
                {resendCooldown.isActive
                  ? t("auth:verify.resendIn", {
                      time: formatCooldown(resendCooldown.secondsLeft),
                    })
                  : t("auth:verify.resend")}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </div>
    </AuthPageShell>
  );
}

function VerificationRecovery({ method, purpose }: VerifyPageProps) {
  const returnSearch = useReturnToSearch();
  const { t } = useTranslation("auth");
  const hasCompleteSearch = Boolean(method && purpose);

  return (
    <AuthPageShell description={t("verify.missingDescription")} title={t("verify.missingTitle")}>
      <div className="grid gap-3">
        {hasCompleteSearch ? (
          <LocalizedLink
            className={buttonVariants({ className: "w-full", size: "lg" })}
            search={returnSearch}
            to={`/auth/${purpose === "register" ? "register" : "login"}?method=${method}`}
          >
            {purpose === "register" ? t("verify.backToRegister") : t("shared.backToLogin")}
          </LocalizedLink>
        ) : (
          <>
            <LocalizedLink
              className={buttonVariants({ className: "w-full", size: "lg" })}
              search={returnSearch}
              to={method ? `/auth/login?method=${method}` : "/auth/login"}
            >
              {t("shared.backToLogin")}
            </LocalizedLink>
            <LocalizedLink
              className={buttonVariants({
                className: "w-full",
                size: "lg",
                variant: "outline",
              })}
              search={returnSearch}
              to={method ? `/auth/register?method=${method}` : "/auth/register"}
            >
              {t("verify.backToRegister")}
            </LocalizedLink>
          </>
        )}
      </div>
    </AuthPageShell>
  );
}

export function ForgotPasswordPage() {
  const { t } = useTranslation(["auth", "common", "errors", "validation"]);
  const getAuthErrorMessage = useAuthErrorMessage();
  const getValidationErrorMessage = useValidationErrorMessage();
  const ready = useAuthReady();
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
          className="inline-flex items-center py-2 text-primary underline-offset-4 hover:underline"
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
            to="/auth/reset-password?token=loknibo-mock-reset"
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
  const returnSearch = useReturnToSearch();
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
        writeAuthMethodPreference("google");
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
                search={returnSearch}
                to="/auth/google/callback?scenario=success"
              >
                {t("auth:googleCallback.retry")}
              </LocalizedLink>
              <LocalizedLink
                className={buttonVariants({ variant: "outline" })}
                search={returnSearch}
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
