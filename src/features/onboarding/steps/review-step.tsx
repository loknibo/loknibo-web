import {
  Location01Icon,
  PencilEdit02Icon,
  SmartPhone01Icon,
  UserSwitchIcon,
} from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";
import { Icon, type IconProps } from "@/components/ui/icon";

import { OnboardingStep } from "../components/onboarding-step";
import { OnboardingStepActions } from "../components/onboarding-step-actions";
import { formatOnboardingPhone } from "../format";
import type { OnboardingLocation, OnboardingMode, OnboardingStepId } from "../types";

type ReviewStepProps = {
  mode: OnboardingMode;
  location: OnboardingLocation | null;
  phone: string | null;
  isSubmitting: boolean;
  errorMessage?: string;
  onEdit: (step: OnboardingStepId) => void;
  onDismissError: () => void;
  onFinish: () => void;
  onBack: () => void;
};

export function ReviewStep({
  mode,
  location,
  phone,
  isSubmitting,
  errorMessage,
  onEdit,
  onDismissError,
  onFinish,
  onBack,
}: ReviewStepProps) {
  const { t } = useTranslation("auth");

  const locationValue =
    location === null
      ? t("onboarding.review.notAdded")
      : location.method === "manual"
        ? location.area
        : (location.address ?? t("onboarding.location.current.addedTitle"));

  const rows: Array<{
    step: OnboardingStepId;
    icon: IconProps["icon"];
    label: string;
    value: string;
  }> = [
    {
      step: "mode",
      icon: UserSwitchIcon,
      label: t("onboarding.review.mode"),
      value: t(`onboarding.mode.${mode}.title`),
    },
    {
      step: "location",
      icon: Location01Icon,
      label: t("onboarding.review.location"),
      value: locationValue,
    },
    {
      step: "phone",
      icon: SmartPhone01Icon,
      label: t("onboarding.review.phone"),
      value: phone ? formatOnboardingPhone(phone) : t("onboarding.review.notAdded"),
    },
  ];

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onFinish();
  };

  return (
    <OnboardingStep
      description={t("onboarding.review.description")}
      onSubmit={submit}
      title={t("onboarding.review.title")}
    >
      <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border">
        {rows.map((row) => (
          <div className="flex items-start gap-3 p-4" key={row.step}>
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-foreground"
            >
              <Icon className="size-4.5" icon={row.icon} />
            </span>
            <div className="min-w-0 flex-1">
              <dt className="text-xs text-muted-foreground">{row.label}</dt>
              <dd className="mt-0.5 text-sm font-medium break-words">{row.value}</dd>
            </div>
            <Button
              aria-label={t("onboarding.review.editAction", { field: row.label })}
              onClick={() => onEdit(row.step)}
              size="sm"
              type="button"
              variant="ghost"
            >
              <Icon icon={PencilEdit02Icon} />
              {t("onboarding.review.edit")}
            </Button>
          </div>
        ))}
      </dl>

      <p className="text-sm text-muted-foreground">{t("onboarding.review.note")}</p>

      {errorMessage ? (
        <ErrorState
          dismissLabel={t("onboarding.actions.dismissError")}
          message={errorMessage}
          onDismiss={onDismissError}
        />
      ) : null}

      <OnboardingStepActions
        backLabel={t("onboarding.actions.back")}
        continueLabel={t("onboarding.actions.finish")}
        isSubmitting={isSubmitting}
        onBack={onBack}
      />
    </OnboardingStep>
  );
}
