import { useId, useState } from "react";

import { Alert02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogout } from "@/features/auth/hooks/use-auth-navigation";

import { useDeleteAccount } from "../hooks/use-profile";

// The literal word the user must type to confirm deletion. It is intentionally
// not translated: it is a fixed confirmation token, not display copy. Matching
// is case-insensitive after trimming surrounding whitespace.
const CONFIRMATION_WORD = "delete";

export function DeleteAccountSection() {
  const { t } = useTranslation("profile");
  const deleteAccount = useDeleteAccount();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const headingId = useId();
  const confirmInputId = useId();
  const hintId = `${confirmInputId}-hint`;
  const errorId = `${confirmInputId}-error`;

  const isPending = deleteAccount.isPending;
  const isConfirmed = confirmation.trim().toLowerCase() === CONFIRMATION_WORD;

  // Opening/closing always starts a clean attempt. A pending deletion locks the
  // dialog so it cannot be dismissed mid-request.
  const handleOpenChange = (next: boolean) => {
    if (isPending) {
      return;
    }

    setOpen(next);
    setConfirmation("");
    setError(null);
  };

  const handleDelete = async () => {
    if (!isConfirmed || isPending) {
      return;
    }

    setError(null);

    try {
      await deleteAccount.mutateAsync();
      // Clear the session and replace the route with the login page. The dialog
      // is left as-is; the navigation takes over.
      await logout();
    } catch {
      // Keep the dialog open with the typed value so the user can retry. The
      // underlying reason is never surfaced or logged (it may carry account
      // detail); a generic localized message is shown instead.
      setError(t("settings.deleteAccount.deleteError"));
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      className="mt-8 rounded-2xl border border-destructive/30 bg-destructive/4 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-foreground" id={headingId}>
            {t("settings.deleteAccount.heading")}
          </h2>
          <p className="max-w-prose text-sm text-muted-foreground">
            {t("settings.deleteAccount.description")}
          </p>
        </div>
        <Button
          className="shrink-0"
          onClick={() => setOpen(true)}
          type="button"
          variant="destructive"
        >
          <Icon aria-hidden="true" icon={Delete02Icon} />
          {t("settings.deleteAccount.action")}
        </Button>
      </div>

      <AlertDialog onOpenChange={handleOpenChange} open={open}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Icon aria-hidden="true" icon={Alert02Icon} />
            </AlertDialogMedia>
            <AlertDialogTitle>{t("settings.deleteAccount.dialogTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("settings.deleteAccount.dialogDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="flex flex-col gap-1.5 text-left">
            <Label htmlFor={confirmInputId}>{t("settings.deleteAccount.confirmLabel")}</Label>
            <Input
              aria-describedby={error ? `${hintId} ${errorId}` : hintId}
              aria-invalid={Boolean(error)}
              autoComplete="off"
              className="bg-card"
              disabled={isPending}
              id={confirmInputId}
              onChange={(event) => {
                setConfirmation(event.target.value);
                setError(null);
              }}
              value={confirmation}
            />
            <p className="text-sm text-muted-foreground" id={hintId}>
              {t("settings.deleteAccount.confirmHint")}
            </p>
            {error ? <FieldError id={errorId}>{error}</FieldError> : null}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {t("settings.deleteAccount.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={!isConfirmed || isPending}
              isLoading={isPending}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              variant="destructive"
            >
              {isPending
                ? t("settings.deleteAccount.deleting")
                : t("settings.deleteAccount.confirmAction")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
