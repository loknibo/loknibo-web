import { useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail01Icon } from "@hugeicons/core-free-icons";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { formatCooldown, useCooldown, VERIFICATION_RESEND_COOLDOWN_MS } from "@/hooks/use-cooldown";

import { useConfirmEmailLink, useRequestEmailLink, useUpdateEmail } from "../hooks/use-profile";
import {
  useProfileServiceMessage,
  useProfileValidationMessage,
} from "../hooks/use-profile-messages";
import { type EmailContactFormValues, emailContactSchema } from "../schemas";
import type { ContactVerification } from "../types";

import { ContactField, type ContactPanelControls } from "./contact-field";

const emailInputId = "profile-email";

type EmailFieldProps = {
  email: ContactVerification;
};

export function EmailField({ email }: EmailFieldProps) {
  const { t } = useTranslation(["profile", "common"]);

  return (
    <ContactField
      copy={{
        add: t("profile:settings.email.add"),
        change: t("profile:settings.email.change"),
        unverified: t("profile:settings.status.unverified"),
        verify: t("profile:settings.email.verify"),
        verifiedAnnouncement: t("profile:settings.email.verifiedAnnouncement"),
      }}
      label={t("profile:settings.email.label")}
      renderEdit={(controls) => <EmailEditForm currentValue={email.value} {...controls} />}
      renderVerify={(controls) => <EmailVerifyPanel email={email.value ?? ""} {...controls} />}
      value={email.value}
      verified={email.verified}
    />
  );
}

function EmailEditForm({
  currentValue,
  onCancel,
  onDone,
}: ContactPanelControls & { currentValue: string | null }) {
  const { t } = useTranslation(["profile", "common"]);
  const getValidationMessage = useProfileValidationMessage();
  const getServiceMessage = useProfileServiceMessage();
  const updateEmail = useUpdateEmail();
  const [serviceError, setServiceError] = useState<string | null>(null);

  const {
    formState: { errors },
    handleSubmit,
    register,
    setFocus,
  } = useForm<EmailContactFormValues>({
    defaultValues: { email: currentValue ?? "" },
    resolver: zodResolver(emailContactSchema),
  });

  useEffect(() => {
    setFocus("email");
  }, [setFocus]);

  const onSubmit = handleSubmit(async ({ email }) => {
    setServiceError(null);

    try {
      await updateEmail.mutateAsync(email);
      onDone();
    } catch (mutationError) {
      setServiceError(getServiceMessage(mutationError));
    }
  });

  const validationError = getValidationMessage(errors.email?.message);

  return (
    <form
      className="flex flex-col gap-4 rounded-xl border border-border bg-muted/40 p-4"
      noValidate
      onSubmit={onSubmit}
    >
      <Field data-invalid={Boolean(validationError)}>
        <FieldLabel htmlFor={emailInputId}>{t("profile:settings.email.inputLabel")}</FieldLabel>
        <Input
          aria-describedby={`${emailInputId}-hint`}
          aria-invalid={Boolean(validationError)}
          autoComplete="email"
          className="bg-card sm:max-w-sm"
          id={emailInputId}
          inputMode="email"
          placeholder={t("profile:settings.email.placeholder")}
          type="email"
          {...register("email")}
        />
        {validationError ? <FieldError>{validationError}</FieldError> : null}
        <p className="text-xs leading-5 text-muted-foreground" id={`${emailInputId}-hint`}>
          {t("profile:settings.email.editHint")}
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
        <Button isLoading={updateEmail.isPending} size="sm" type="submit">
          {t("profile:settings.email.continue")}
        </Button>
        <Button
          disabled={updateEmail.isPending}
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

function EmailVerifyPanel({ email, onCancel, onDone }: ContactPanelControls & { email: string }) {
  const { t } = useTranslation(["profile", "common"]);
  const getServiceMessage = useProfileServiceMessage();
  const requestLink = useRequestEmailLink();
  const confirmLink = useConfirmEmailLink();
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const requestedRef = useRef(false);
  const resendCooldown = useCooldown(VERIFICATION_RESEND_COOLDOWN_MS);

  const sendLink = async () => {
    setError(null);

    try {
      const { token: issuedToken } = await requestLink.mutateAsync();
      setToken(issuedToken);
      resendCooldown.start();
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  };

  // Request the link as soon as the panel opens; the ref guards against a
  // duplicate request under React Strict Mode's double effect invocation. The
  // panel is mounted fresh per verification, so sending once on mount is the
  // intended behavior.
  // biome-ignore lint/correctness/useExhaustiveDependencies: send exactly once when the panel mounts.
  useEffect(() => {
    if (requestedRef.current) {
      return;
    }

    requestedRef.current = true;
    void sendLink();
  }, []);

  const confirm = async () => {
    if (!token) {
      return;
    }

    setError(null);

    try {
      await confirmLink.mutateAsync(token);
      onDone();
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  };

  const isSending = requestLink.isPending && !token;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
      <div className="flex gap-2.5">
        <Icon
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-foreground"
          icon={Mail01Icon}
          strokeWidth={1.8}
        />
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium text-foreground">
            {isSending
              ? t("profile:settings.email.sending")
              : t("profile:settings.email.linkSentTitle")}
          </p>
          {isSending ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner className="size-4" />
              {t("common:loading")}
            </p>
          ) : (
            <p className="text-sm wrap-break-word text-muted-foreground">
              {t("profile:settings.email.linkSent", { email })}
            </p>
          )}
        </div>
      </div>
      {error ? (
        <ErrorState
          dismissLabel={t("common:dismiss")}
          message={error}
          onDismiss={() => setError(null)}
        />
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={confirmLink.isPending || resendCooldown.isActive}
          isLoading={requestLink.isPending}
          onClick={() => void sendLink()}
          size="sm"
          type="button"
          variant="outline"
          className="tabular-nums"
        >
          {resendCooldown.isActive
            ? t("profile:settings.email.resendIn", {
                time: formatCooldown(resendCooldown.secondsLeft),
              })
            : t("profile:settings.email.resend")}
        </Button>
        <Button onClick={onCancel} size="sm" type="button" variant="ghost">
          {t("common:cancel")}
        </Button>
      </div>
      <div className="space-y-2 border-t border-dashed border-border pt-3">
        <p className="text-xs leading-5 text-muted-foreground">
          {t("profile:settings.email.devHint")}
        </p>
        <Button
          disabled={!token}
          isLoading={confirmLink.isPending}
          onClick={() => void confirm()}
          size="sm"
          type="button"
          variant="secondary"
        >
          {t("profile:settings.email.devOpenLink")}
        </Button>
      </div>
    </div>
  );
}
