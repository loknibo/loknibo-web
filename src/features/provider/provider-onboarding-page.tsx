import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building06Icon,
  UserCircleIcon,
  UserMultiple02Icon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Alert } from "@/components/ui/alert";
import { RadioGroup } from "@/components/ui/radio-group";
import { useValidationErrorMessage } from "@/features/auth/components/auth-fields";
import { OnboardingChoiceCard } from "@/features/onboarding/components/onboarding-choice-card";
import { OnboardingStep } from "@/features/onboarding/components/onboarding-step";
import { OnboardingStepActions } from "@/features/onboarding/components/onboarding-step-actions";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { ProviderTextArea, ProviderTextField } from "./components/provider-fields";
import { ProviderPage } from "./components/provider-page";
import { useCompleteProviderOnboarding } from "./hooks/use-provider-identity";
import {
  clearProviderOnboardingDraft,
  readProviderOnboardingDraft,
  writeProviderOnboardingDraft,
} from "./onboarding-draft";
import {
  buildOnboardingInput,
  type ProviderIdentityStepValues,
  type ProviderProfessionalStepValues,
  providerIdentityStepSchema,
  providerProfessionalStepSchema,
} from "./schemas";
import type { ProviderOnboardingStepId } from "./types";

const stepOrder: ProviderOnboardingStepId[] = ["identity", "professional", "review"];

export function ProviderOnboardingPage() {
  const { t } = useTranslation("provider");
  const router = useRouter();
  const locale = useLocale();
  const completeMutation = useCompleteProviderOnboarding();

  const [draft, setDraft] = useState(() => readProviderOnboardingDraft());
  const [submitError, setSubmitError] = useState<string | undefined>(undefined);

  const stepIndex = stepOrder.indexOf(draft.step);

  const goToIdentity = (identity: ProviderIdentityStepValues) => {
    const next = { ...draft, step: "professional" as const, identity };
    setDraft(next);
    writeProviderOnboardingDraft(next);
  };

  const goToReview = (professional: ProviderProfessionalStepValues) => {
    const next = { ...draft, step: "review" as const, professional };
    setDraft(next);
    writeProviderOnboardingDraft(next);
  };

  const backTo = (step: ProviderOnboardingStepId) => {
    const next = { ...draft, step };
    setDraft(next);
    writeProviderOnboardingDraft(next);
  };

  const finish = () => {
    if (!draft.identity || !draft.professional) {
      return;
    }

    setSubmitError(undefined);
    completeMutation.mutate(buildOnboardingInput(draft.identity, draft.professional), {
      onSuccess: () => {
        clearProviderOnboardingDraft();
        void router.navigate({ href: getLocalizedPath("/provider", locale), replace: true });
      },
      onError: () => setSubmitError(t("onboarding.errors.generic")),
    });
  };

  return (
    <ProviderPage className="max-w-2xl">
      <div className="mb-8">
        <p className="text-sm font-medium text-muted-foreground tabular-nums">
          {t(`onboarding.steps.${draft.step}`)}
        </p>
        <div aria-hidden="true" className="mt-3 grid grid-cols-3 gap-1.5">
          {stepOrder.map((step, index) => (
            <span
              key={step}
              className={`h-1 rounded-full transition-colors duration-300 ${
                index <= stepIndex ? "bg-brand-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>

      {draft.step === "identity" ? (
        <IdentityStep defaultValues={draft.identity} onSubmit={goToIdentity} />
      ) : draft.step === "professional" ? (
        <ProfessionalStep
          defaultValues={draft.professional}
          onBack={() => backTo("identity")}
          onSubmit={goToReview}
        />
      ) : draft.identity && draft.professional ? (
        <ReviewStep
          error={submitError}
          identity={draft.identity}
          isSubmitting={completeMutation.isPending}
          onBack={() => backTo("professional")}
          onFinish={finish}
          professional={draft.professional}
        />
      ) : (
        <IdentityStep defaultValues={draft.identity} onSubmit={goToIdentity} />
      )}
    </ProviderPage>
  );
}

function IdentityStep({
  defaultValues,
  onSubmit,
}: {
  defaultValues: ProviderIdentityStepValues | null;
  onSubmit: (values: ProviderIdentityStepValues) => void;
}) {
  const { t } = useTranslation("provider");
  const toMessage = useValidationErrorMessage();
  const { control, register, handleSubmit, watch, formState } = useForm<ProviderIdentityStepValues>(
    {
      resolver: zodResolver(providerIdentityStepSchema),
      defaultValues: defaultValues ?? {
        providerType: undefined,
        displayName: "",
        businessName: "",
        bio: "",
      },
      mode: "onSubmit",
    },
  );
  const providerType = watch("providerType");

  return (
    <OnboardingStep
      description={t("onboarding.identity.description")}
      onSubmit={handleSubmit(onSubmit)}
      title={t("onboarding.identity.title")}
    >
      <Controller
        control={control}
        name="providerType"
        render={({ field }) => (
          <RadioGroup
            aria-label={t("onboarding.identity.typeLabel")}
            onValueChange={(value) => field.onChange(value)}
            ref={field.ref}
            value={field.value ?? null}
          >
            <OnboardingChoiceCard
              description={t("onboarding.identity.typeIndividualDescription")}
              icon={UserCircleIcon}
              invalid={Boolean(formState.errors.providerType)}
              title={t("onboarding.identity.typeIndividual")}
              value="individual"
            />
            <OnboardingChoiceCard
              description={t("onboarding.identity.typeBusinessDescription")}
              icon={Building06Icon}
              invalid={Boolean(formState.errors.providerType)}
              title={t("onboarding.identity.typeBusiness")}
              value="business"
            />
          </RadioGroup>
        )}
      />

      <ProviderTextField
        autoComplete="name"
        description={t("onboarding.identity.displayNameHelp")}
        error={toMessage(formState.errors.displayName?.message)}
        label={t("onboarding.identity.displayNameLabel")}
        placeholder={t("onboarding.identity.displayNamePlaceholder")}
        {...register("displayName")}
      />

      {providerType === "business" ? (
        <ProviderTextField
          autoComplete="organization"
          error={toMessage(formState.errors.businessName?.message)}
          label={t("onboarding.identity.businessNameLabel")}
          placeholder={t("onboarding.identity.businessNamePlaceholder")}
          {...register("businessName")}
        />
      ) : null}

      <ProviderTextArea
        description={t("onboarding.identity.bioHelp")}
        error={toMessage(formState.errors.bio?.message)}
        label={t("onboarding.identity.bioLabel")}
        placeholder={t("onboarding.identity.bioPlaceholder")}
        rows={4}
        {...register("bio")}
      />

      <OnboardingStepActions continueLabel={t("onboarding.actions.continue")} />
    </OnboardingStep>
  );
}

function ProfessionalStep({
  defaultValues,
  onBack,
  onSubmit,
}: {
  defaultValues: ProviderProfessionalStepValues | null;
  onBack: () => void;
  onSubmit: (values: ProviderProfessionalStepValues) => void;
}) {
  const { t } = useTranslation("provider");
  const toMessage = useValidationErrorMessage();
  const { control, register, handleSubmit, watch, formState } =
    useForm<ProviderProfessionalStepValues>({
      resolver: zodResolver(providerProfessionalStepSchema),
      defaultValues: defaultValues ?? {
        workStyle: undefined,
        yearsOfExperience: "",
        teamSize: "",
        skills: "",
      },
      mode: "onSubmit",
    });
  const workStyle = watch("workStyle");

  return (
    <OnboardingStep
      description={t("onboarding.professional.description")}
      onSubmit={handleSubmit(onSubmit)}
      title={t("onboarding.professional.title")}
    >
      <Controller
        control={control}
        name="workStyle"
        render={({ field }) => (
          <RadioGroup
            aria-label={t("onboarding.professional.workStyleLabel")}
            onValueChange={(value) => field.onChange(value)}
            ref={field.ref}
            value={field.value ?? null}
          >
            <OnboardingChoiceCard
              description={t("onboarding.professional.soloDescription")}
              icon={Wrench01Icon}
              invalid={Boolean(formState.errors.workStyle)}
              title={t("onboarding.professional.solo")}
              value="solo"
            />
            <OnboardingChoiceCard
              description={t("onboarding.professional.teamDescription")}
              icon={UserMultiple02Icon}
              invalid={Boolean(formState.errors.workStyle)}
              title={t("onboarding.professional.team")}
              value="team"
            />
          </RadioGroup>
        )}
      />

      <ProviderTextField
        error={toMessage(formState.errors.yearsOfExperience?.message)}
        inputMode="numeric"
        label={t("onboarding.professional.experienceLabel")}
        placeholder={t("onboarding.professional.experiencePlaceholder")}
        {...register("yearsOfExperience")}
      />

      {workStyle === "team" ? (
        <ProviderTextField
          error={toMessage(formState.errors.teamSize?.message)}
          inputMode="numeric"
          label={t("onboarding.professional.teamSizeLabel")}
          placeholder={t("onboarding.professional.teamSizePlaceholder")}
          {...register("teamSize")}
        />
      ) : null}

      <ProviderTextField
        description={t("onboarding.professional.skillsHelp")}
        error={toMessage(formState.errors.skills?.message)}
        label={t("onboarding.professional.skillsLabel")}
        placeholder={t("onboarding.professional.skillsPlaceholder")}
        {...register("skills")}
      />

      <OnboardingStepActions
        backLabel={t("onboarding.actions.back")}
        continueLabel={t("onboarding.actions.continue")}
        onBack={onBack}
      />
    </OnboardingStep>
  );
}

function ReviewStep({
  error,
  identity,
  isSubmitting,
  onBack,
  onFinish,
  professional,
}: {
  error?: string;
  identity: ProviderIdentityStepValues;
  isSubmitting: boolean;
  onBack: () => void;
  onFinish: () => void;
  professional: ProviderProfessionalStepValues;
}) {
  const { t } = useTranslation("provider");
  const input = buildOnboardingInput(identity, professional);

  const rows: { label: string; value: string }[] = [
    {
      label: t("onboarding.review.typeRow"),
      value: t(
        input.providerType === "business"
          ? "onboarding.identity.typeBusiness"
          : "onboarding.identity.typeIndividual",
      ),
    },
    { label: t("onboarding.review.nameRow"), value: input.displayName },
    ...(input.businessName
      ? [{ label: t("onboarding.review.businessRow"), value: input.businessName }]
      : []),
    {
      label: t("onboarding.review.bioRow"),
      value: input.bio ?? t("onboarding.review.none"),
    },
    {
      label: t("onboarding.review.experienceRow"),
      value:
        input.yearsOfExperience === null
          ? t("onboarding.review.none")
          : t("onboarding.review.experienceValue", { count: input.yearsOfExperience }),
    },
    {
      label: t("onboarding.review.teamRow"),
      value:
        input.teamSize === null
          ? t("onboarding.review.none")
          : t("onboarding.review.teamValue", { count: input.teamSize }),
    },
    {
      label: t("onboarding.review.skillsRow"),
      value: input.skills.length > 0 ? input.skills.join(", ") : t("onboarding.review.none"),
    },
  ];

  return (
    <OnboardingStep
      description={t("onboarding.review.description")}
      onSubmit={(event) => {
        event.preventDefault();
        onFinish();
      }}
      title={t("onboarding.review.title")}
    >
      {error ? <Alert variant="destructive">{error}</Alert> : null}
      <dl className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
        {rows.map((row) => (
          <div className="flex gap-4 px-4 py-3 sm:px-5" key={row.label}>
            <dt className="w-32 shrink-0 text-sm text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 flex-1 text-sm font-medium break-words">{row.value}</dd>
          </div>
        ))}
      </dl>
      <OnboardingStepActions
        backLabel={t("onboarding.actions.back")}
        continueLabel={t("onboarding.actions.finish")}
        isSubmitting={isSubmitting}
        onBack={onBack}
      />
    </OnboardingStep>
  );
}
