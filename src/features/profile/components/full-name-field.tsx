import { useEffect, useRef, useState } from "react";

import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { toastManager } from "@/components/ui/toast";

import { useUpdateFullName } from "../hooks/use-profile";
import {
  useProfileServiceMessage,
  useProfileValidationMessage,
} from "../hooks/use-profile-messages";
import { fullNameSchema } from "../schemas";

import { ProfileFieldRow } from "./profile-field-row";

const fullNameInputId = "profile-full-name";

type FullNameFieldProps = {
  fullName: string;
};

export function FullNameField({ fullName }: FullNameFieldProps) {
  const { t } = useTranslation(["profile", "common"]);
  const getValidationMessage = useProfileValidationMessage();
  const getServiceMessage = useProfileServiceMessage();
  const updateFullName = useUpdateFullName();
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(fullName);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the local draft in step with server state while the field rests.
  useEffect(() => {
    if (!isEditing) {
      setValue(fullName);
    }
  }, [fullName, isEditing]);

  // Focus and select the value when the editor opens.
  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const startEditing = () => {
    setError(null);
    setValue(fullName);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setError(null);
    setValue(fullName);
    setIsEditing(false);
  };

  // Persist on blur (or Enter). Invalid input keeps the editor open with an
  // error; an unchanged value just closes it without a request.
  const commit = async () => {
    if (updateFullName.isPending) {
      return;
    }

    const parsed = fullNameSchema.safeParse({ fullName: value });

    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message;
      setError(getValidationMessage(message) ?? t("profile:settings.errors.generic"));
      inputRef.current?.focus();
      return;
    }

    if (parsed.data.fullName === fullName) {
      setIsEditing(false);
      setError(null);
      return;
    }

    try {
      await updateFullName.mutateAsync(parsed.data.fullName);
      setIsEditing(false);
      setError(null);
      toastManager.add({ title: t("profile:settings.toast.updated"), type: "success" });
    } catch (mutationError) {
      setError(getServiceMessage(mutationError));
      inputRef.current?.focus();
    }
  };

  return (
    <ProfileFieldRow
      htmlFor={isEditing ? fullNameInputId : undefined}
      label={t("profile:settings.fullName.label")}
    >
      {isEditing ? (
        <div className="flex w-full flex-col gap-1 sm:w-72">
          <Input
            aria-describedby={error ? `${fullNameInputId}-error` : undefined}
            aria-invalid={Boolean(error)}
            autoComplete="name"
            className="bg-card"
            id={fullNameInputId}
            onBlur={() => void commit()}
            onChange={(event) => {
              setValue(event.target.value);
              setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void commit();
              } else if (event.key === "Escape") {
                event.preventDefault();
                cancelEditing();
              }
            }}
            ref={inputRef}
            value={value}
          />
          {error ? <FieldError id={`${fullNameInputId}-error`}>{error}</FieldError> : null}
        </div>
      ) : (
        <div className="flex min-w-0 items-center gap-1">
          <span className="min-w-0 text-sm wrap-break-word text-foreground">{fullName}</span>
          <Button
            aria-label={t("profile:settings.fullName.edit")}
            className="text-muted-foreground"
            onClick={startEditing}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <Icon aria-hidden="true" icon={PencilEdit02Icon} />
          </Button>
        </div>
      )}
    </ProfileFieldRow>
  );
}
