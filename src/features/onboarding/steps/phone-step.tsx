import { useId } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { PhoneNumberInput } from "@/components/common/phone-number-input";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useValidationErrorMessage } from "@/features/auth/components/auth-fields";

import { OnboardingStep } from "../components/onboarding-step";
import { OnboardingStepActions } from "../components/onboarding-step-actions";
import { type OnboardingPhoneFormValues, onboardingPhoneSchema } from "../schemas";

type PhoneStepProps = {
  defaultPhone: string | null;
  externalError?: string;
  onClearExternalError: () => void;
  onSubmit: (phone: string) => void;
  onBack: () => void;
  onSkip: () => void;
};

export function PhoneStep({
  defaultPhone,
  externalError,
  onClearExternalError,
  onSubmit,
  onBack,
  onSkip,
}: PhoneStepProps) {
  const { t } = useTranslation("auth");
  const validationMessage = useValidationErrorMessage();
  const phoneId = useId();
  const descriptionId = useId();
  const errorId = useId();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingPhoneFormValues>({
    resolver: zodResolver(onboardingPhoneSchema),
    defaultValues: { phone: defaultPhone ?? "" },
    mode: "onTouched",
  });

  const validationError = validationMessage(errors.phone?.message);
  const error = validationError ?? externalError;

  const submit = handleSubmit(({ phone }) => onSubmit(phone));

  const { onChange, ...phoneField } = register("phone");

  return (
    <OnboardingStep
      description={t("onboarding.phone.description")}
      onSubmit={submit}
      title={t("onboarding.phone.title")}
    >
      <Field data-invalid={Boolean(error)}>
        <FieldLabel htmlFor={phoneId}>{t("onboarding.phone.label")}</FieldLabel>
        <PhoneNumberInput
          aria-describedby={[descriptionId, error ? errorId : null].filter(Boolean).join(" ")}
          aria-invalid={Boolean(error)}
          autoComplete="tel-national"
          className="sm:max-w-sm"
          id={phoneId}
          maxLength={20}
          {...phoneField}
          onChange={(event) => {
            onClearExternalError();
            void onChange(event);
          }}
        />
        <FieldDescription id={descriptionId}>{t("onboarding.phone.hint")}</FieldDescription>
        {error ? <FieldError id={errorId}>{error}</FieldError> : null}
      </Field>

      <OnboardingStepActions
        backLabel={t("onboarding.actions.back")}
        continueLabel={t("onboarding.actions.continue")}
        onBack={onBack}
        onSkip={onSkip}
        skipLabel={t("onboarding.actions.skip")}
      />
    </OnboardingStep>
  );
}
