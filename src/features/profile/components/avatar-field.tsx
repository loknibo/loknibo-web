import { useRef, useState } from "react";

import { Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";

import { useRemoveAvatar, useUpdateAvatar } from "../hooks/use-profile";
import {
  useProfileServiceMessage,
  useProfileValidationMessage,
} from "../hooks/use-profile-messages";
import { validateAvatarFile } from "../schemas";

import { ProfileAvatar } from "./profile-avatar";
import { ProfileFieldRow } from "./profile-field-row";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result as string));
    reader.addEventListener("error", () => reject(reader.error ?? new Error("read-failed")));
    reader.readAsDataURL(file);
  });
}

type AvatarFieldProps = {
  avatarUrl: string | null;
  name: string;
};

export function AvatarField({ avatarUrl, name }: AvatarFieldProps) {
  const { t } = useTranslation(["profile", "common"]);
  const getValidationMessage = useProfileValidationMessage();
  const getServiceMessage = useProfileServiceMessage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const updateAvatar = useUpdateAvatar();
  const removeAvatar = useRemoveAvatar();
  const isBusy = updateAvatar.isPending || removeAvatar.isPending;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset the control so selecting the same file again still fires a change.
    event.target.value = "";

    if (!file) {
      return;
    }

    const validationError = validateAvatarFile(file);

    if (validationError) {
      setError(getValidationMessage(validationError) ?? t("profile:settings.errors.generic"));
      return;
    }

    setError(null);

    try {
      const dataUrl = await readFileAsDataUrl(file);
      await updateAvatar.mutateAsync(dataUrl);
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  };

  const handleRemove = async () => {
    setError(null);

    try {
      await removeAvatar.mutateAsync();
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
    }
  };

  return (
    <ProfileFieldRow
      footer={
        error ? (
          <ErrorState
            dismissLabel={t("common:dismiss")}
            message={error}
            onDismiss={() => setError(null)}
          />
        ) : null
      }
      label={t("profile:settings.picture.label")}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("profile:settings.picture.menu")}
          className="group relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isBusy}
          type="button"
        >
          <ProfileAvatar
            alt={t("profile:settings.picture.alt")}
            avatarUrl={avatarUrl}
            name={name}
          />
          {isBusy ? (
            <span className="absolute inset-0 grid place-items-center rounded-full bg-background/70">
              <Spinner className="size-5" />
            </span>
          ) : (
            <span className="pointer-events-none absolute inset-0 grid place-items-center rounded-full bg-black/70 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
              <Icon aria-hidden="true" className="size-4 text-white" icon={PencilEdit02Icon} />
            </span>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => inputRef.current?.click()}>
            <Icon aria-hidden="true" icon={PencilEdit02Icon} />
            <span>{t("profile:settings.picture.change")}</span>
          </DropdownMenuItem>
          {avatarUrl ? (
            <DropdownMenuItem onClick={() => void handleRemove()} variant="destructive">
              <Icon aria-hidden="true" icon={Delete02Icon} />
              <span>{t("profile:settings.picture.remove")}</span>
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <input
        accept="image/jpeg,image/png,image/webp"
        aria-label={t("profile:settings.picture.change")}
        className="sr-only"
        onChange={(event) => void handleFileChange(event)}
        ref={inputRef}
        tabIndex={-1}
        type="file"
      />
    </ProfileFieldRow>
  );
}
