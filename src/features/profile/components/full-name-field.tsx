import { useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { useUpdateFullName } from "../hooks/use-profile";
import {
  useProfileServiceMessage,
  useProfileValidationMessage,
} from "../hooks/use-profile-messages";
import { type FullNameFormValues, fullNameSchema } from "../schemas";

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
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const savedTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const {
    formState: { errors, isDirty, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm<FullNameFormValues>({
    values: { fullName },
    resolver: zodResolver(fullNameSchema),
  });

  useEffect(() => () => clearTimeout(savedTimeout.current), []);

  const onSubmit = handleSubmit(async (values) => {
    setServiceError(null);
    setSaved(false);

    try {
      const updated = await updateFullName.mutateAsync(values.fullName);
      reset({ fullName: updated.fullName });
      setSaved(true);
      clearTimeout(savedTimeout.current);
      savedTimeout.current = setTimeout(() => setSaved(false), 4000);
    } catch (mutationError) {
      setServiceError(getServiceMessage(mutationError));
    }
  });

  const validationError = getValidationMessage(errors.fullName?.message);

  return (
    <ProfileFieldRow htmlFor={fullNameInputId} label={t("profile:settings.fullName.label")}>
      <form
        className="flex w-full flex-col gap-2 sm:w-auto sm:items-end"
        noValidate
        onSubmit={onSubmit}
      >
        <div className="flex w-full items-start gap-2 sm:w-auto">
          <div className="flex w-full flex-col gap-1 sm:w-64">
            <Input
              aria-describedby={validationError ? `${fullNameInputId}-error` : undefined}
              aria-invalid={Boolean(validationError)}
              autoComplete="name"
              className="bg-card"
              id={fullNameInputId}
              {...register("fullName")}
            />
            {validationError ? (
              <FieldError id={`${fullNameInputId}-error`}>{validationError}</FieldError>
            ) : null}
          </div>
          <Button disabled={!isDirty} isLoading={isSubmitting} size="sm" type="submit">
            {t("common:save")}
          </Button>
        </div>
        <p aria-live="polite" className="text-xs font-medium text-primary empty:hidden">
          {saved ? t("profile:settings.fullName.saved") : ""}
        </p>
        {serviceError ? (
          <ErrorState
            className="w-full"
            dismissLabel={t("common:dismiss")}
            message={serviceError}
            onDismiss={() => setServiceError(null)}
          />
        ) : null}
      </form>
    </ProfileFieldRow>
  );
}
