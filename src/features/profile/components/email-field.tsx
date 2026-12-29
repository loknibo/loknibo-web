import { useState } from "react";

import { Mail01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";

import { useConfirmEmailLink, useRequestEmailLink } from "../hooks/use-profile";
import { useProfileServiceMessage } from "../hooks/use-profile-messages";
import type { ContactVerification } from "../types";

import { ProfileFieldRow } from "./profile-field-row";
import { VerificationBadge } from "./verification-badge";

type EmailFieldProps = {
  email: ContactVerification;
};

export function EmailField({ email }: EmailFieldProps) {
  const { t } = useTranslation(["profile", "common"]);
  const getServiceMessage = useProfileServiceMessage();
  const requestLink = useRequestEmailLink();
  const confirmLink = useConfirmEmailLink();
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startVerification = async () => {
    setError(null);

    try {
      const { token: issuedToken } = await requestLink.mutateAsync();
      setToken(issuedToken);
      setOpen(true);
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  };

  const confirmVerification = async () => {
    if (!token) {
      return;
    }

    setError(null);

    try {
      await confirmLink.mutateAsync(token);
      setOpen(false);
      setToken(null);
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  };

  const closePanel = () => {
    setOpen(false);
    setError(null);
    setToken(null);
  };

  return (
    <ProfileFieldRow
      footer={
        !email.verified && open ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex gap-2.5">
              <HugeiconsIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-foreground"
                icon={Mail01Icon}
                strokeWidth={1.8}
              />
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium text-foreground">
                  {t("profile:settings.email.linkSentTitle")}
                </p>
                <p className="text-sm break-words text-muted-foreground">
                  {t("profile:settings.email.linkSent", { email: email.value })}
                </p>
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
                isLoading={requestLink.isPending}
                onClick={() => void startVerification()}
                size="sm"
                type="button"
                variant="outline"
              >
                {t("profile:settings.email.resend")}
              </Button>
              <Button onClick={closePanel} size="sm" type="button" variant="ghost">
                {t("common:cancel")}
              </Button>
            </div>
            <div className="space-y-2 border-t border-dashed border-border pt-3">
              <p className="text-xs leading-5 text-muted-foreground">
                {t("profile:settings.email.devHint")}
              </p>
              <Button
                isLoading={confirmLink.isPending}
                onClick={() => void confirmVerification()}
                size="sm"
                type="button"
                variant="secondary"
              >
                {t("profile:settings.email.devOpenLink")}
              </Button>
            </div>
          </div>
        ) : null
      }
      label={t("profile:settings.email.label")}
    >
      <div className="flex flex-col items-start gap-1.5 sm:items-end">
        <span className="text-sm break-all text-foreground">{email.value}</span>
        <div className="flex items-center gap-3">
          <VerificationBadge
            unverifiedLabel={t("profile:settings.status.unverified")}
            verified={email.verified}
            verifiedLabel={t("profile:settings.status.verified")}
          />
          {!email.verified && !open ? (
            <Button
              isLoading={requestLink.isPending}
              onClick={() => void startVerification()}
              size="sm"
              type="button"
              variant="outline"
            >
              {t("profile:settings.email.verify")}
            </Button>
          ) : null}
        </div>
      </div>
      {email.verified ? (
        <span className="sr-only" role="status">
          {t("profile:settings.email.verifiedAnnouncement")}
        </span>
      ) : null}
    </ProfileFieldRow>
  );
}
