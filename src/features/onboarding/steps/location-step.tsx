import { useId, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Edit02Icon, Gps01Icon } from "@hugeicons/core-free-icons";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { useValidationErrorMessage } from "@/features/auth/components/auth-fields";

import { LocationStatusPanel } from "../components/location-status-panel";
import { OnboardingChoiceCard } from "../components/onboarding-choice-card";
import { OnboardingStep } from "../components/onboarding-step";
import { OnboardingStepActions } from "../components/onboarding-step-actions";
import { useGeolocation } from "../hooks/use-geolocation";
import { type ManualLocationFormValues, manualLocationSchema } from "../schemas";
import type { OnboardingLocation, OnboardingLocationMethod } from "../types";

type LocationStepProps = {
  defaultLocation: OnboardingLocation | null;
  onSubmit: (location: OnboardingLocation) => void;
  onBack: () => void;
  onSkip: () => void;
};

export function LocationStep({ defaultLocation, onSubmit, onBack, onSkip }: LocationStepProps) {
  const { t } = useTranslation("auth");
  const validationMessage = useValidationErrorMessage();
  const areaId = useId();
  const areaErrorId = useId();
  const currentErrorId = useId();

  const [method, setMethod] = useState<OnboardingLocationMethod | null>(
    defaultLocation?.method ?? null,
  );
  const [currentError, setCurrentError] = useState(false);

  const geo = useGeolocation(defaultLocation?.method === "current" ? defaultLocation : null);

  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm<ManualLocationFormValues>({
    resolver: zodResolver(manualLocationSchema),
    defaultValues: {
      method: "manual",
      area: defaultLocation?.method === "manual" ? defaultLocation.area : "",
    },
    mode: "onSubmit",
  });
  const areaError = validationMessage(errors.area?.message);

  const selectMethod = (value: string) => {
    setCurrentError(false);
    setMethod(value as OnboardingLocationMethod);
  };

  const switchToManual = () => {
    setCurrentError(false);
    setMethod("manual");
    window.setTimeout(() => setFocus("area"), 0);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (method === "current") {
      if (geo.location) {
        onSubmit(geo.location);
      } else {
        setCurrentError(true);
      }
      return;
    }

    if (method === "manual") {
      void handleSubmit(({ area }) => onSubmit({ method: "manual", area }))(event);
      return;
    }

    // Nothing selected: location is optional, so steer the user to skip.
    setCurrentError(true);
  };

  return (
    <OnboardingStep
      description={t("onboarding.location.description")}
      onSubmit={submit}
      title={t("onboarding.location.title")}
    >
      <RadioGroup
        aria-label={t("onboarding.location.title")}
        onValueChange={selectMethod}
        value={method}
      >
        <OnboardingChoiceCard
          description={t("onboarding.location.current.cardDescription")}
          icon={Gps01Icon}
          disabled={geo.status === "unsupported"}
          title={t("onboarding.location.current.cardTitle")}
          value="current"
        />
        <OnboardingChoiceCard
          description={t("onboarding.location.manual.cardDescription")}
          icon={Edit02Icon}
          title={t("onboarding.location.manual.cardTitle")}
          value="manual"
        />
      </RadioGroup>

      {method === "current" ? (
        <div className="flex flex-col gap-2">
          <LocationStatusPanel
            onRequest={() => {
              setCurrentError(false);
              geo.request();
            }}
            onUseManual={switchToManual}
            status={geo.status}
          />
          {currentError ? (
            <p className="text-sm text-destructive" id={currentErrorId} role="alert">
              {t("onboarding.location.current.required")}
            </p>
          ) : null}
        </div>
      ) : null}

      {method === "manual" ? (
        <Field data-invalid={Boolean(areaError)}>
          <FieldLabel htmlFor={areaId}>{t("onboarding.location.manual.label")}</FieldLabel>
          <Input
            aria-describedby={areaError ? areaErrorId : undefined}
            aria-invalid={Boolean(areaError)}
            autoComplete="address-level2"
            className="bg-card px-3"
            id={areaId}
            {...register("area")}
          />
          <FieldDescription>{t("onboarding.location.manual.hint")}</FieldDescription>
          {areaError ? <FieldError id={areaErrorId}>{areaError}</FieldError> : null}
        </Field>
      ) : null}

      {method === null && currentError ? (
        <p className="text-sm text-destructive" role="alert">
          {t("onboarding.location.chooseOrSkip")}
        </p>
      ) : null}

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
