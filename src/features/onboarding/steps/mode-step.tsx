import { useId } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { UserSearch01Icon, Wrench01Icon } from "@hugeicons/core-free-icons";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FieldError } from "@/components/ui/field";
import { RadioGroup } from "@/components/ui/radio-group";
import { useValidationErrorMessage } from "@/features/auth/components/auth-fields";

import { OnboardingChoiceCard } from "../components/onboarding-choice-card";
import { OnboardingStep } from "../components/onboarding-step";
import { OnboardingStepActions } from "../components/onboarding-step-actions";
import { type OnboardingModeFormValues, onboardingModeSchema } from "../schemas";
import type { OnboardingMode } from "../types";

type ModeStepProps = {
  defaultMode: OnboardingMode | null;
  onSubmit: (mode: OnboardingMode) => void;
};

export function ModeStep({ defaultMode, onSubmit }: ModeStepProps) {
  const { t } = useTranslation("auth");
  const validationMessage = useValidationErrorMessage();
  const errorId = useId();
  const { control, handleSubmit, formState } = useForm<OnboardingModeFormValues>({
    resolver: zodResolver(onboardingModeSchema),
    defaultValues: { mode: defaultMode ?? undefined },
    mode: "onSubmit",
  });
  const error = validationMessage(formState.errors.mode?.message);

  const submit = handleSubmit(({ mode }) => onSubmit(mode));

  return (
    <OnboardingStep
      description={t("onboarding.mode.description")}
      onSubmit={submit}
      title={t("onboarding.mode.title")}
    >
      <Controller
        control={control}
        name="mode"
        render={({ field }) => (
          <RadioGroup
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            aria-label={t("onboarding.mode.title")}
            onValueChange={(value) => field.onChange(value)}
            ref={field.ref}
            value={field.value ?? null}
          >
            <OnboardingChoiceCard
              description={t("onboarding.mode.seeker.description")}
              icon={UserSearch01Icon}
              invalid={Boolean(error)}
              title={t("onboarding.mode.seeker.title")}
              value="seeker"
            />
            <OnboardingChoiceCard
              description={t("onboarding.mode.provider.description")}
              icon={Wrench01Icon}
              invalid={Boolean(error)}
              title={t("onboarding.mode.provider.title")}
              value="provider"
            />
          </RadioGroup>
        )}
      />
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
      <OnboardingStepActions continueLabel={t("onboarding.actions.continue")} />
    </OnboardingStep>
  );
}
