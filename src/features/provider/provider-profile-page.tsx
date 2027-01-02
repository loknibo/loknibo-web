import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building06Icon,
  CheckmarkCircle02Icon,
  Edit02Icon,
  UserCircleIcon,
  UserMultiple02Icon,
  ViewIcon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { RadioGroup } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { toastManager } from "@/components/ui/toast";
import { useValidationErrorMessage } from "@/features/auth/components/auth-fields";
import { OnboardingChoiceCard } from "@/features/onboarding/components/onboarding-choice-card";

import { ProviderTextArea, ProviderTextField } from "./components/provider-fields";
import { ProviderLink } from "./components/provider-link";
import { ProviderPage, ProviderPageHeader } from "./components/provider-page";
import { useProviderIdentityQuery, useUpdateProviderIdentity } from "./hooks/use-provider-identity";
import {
  buildIdentityPatch,
  type ProviderProfileFormValues,
  profileFormDefaults,
  providerProfileFormSchema,
} from "./schemas";
import type { ProviderIdentity, VerificationStatus } from "./types";

export function ProviderProfilePage() {
  const { t } = useTranslation("provider");
  const { data: identity, isLoading } = useProviderIdentityQuery();
  const [isEditing, setIsEditing] = useState(false);

  if (isLoading) {
    return (
      <ProviderPage>
        <Skeleton className="h-9 w-48 rounded-lg" />
        <div className="mt-8 space-y-4" aria-busy="true" role="status">
          <span className="sr-only">{t("meta.profile.title")}</span>
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </ProviderPage>
    );
  }

  if (!identity) {
    return null;
  }

  return (
    <ProviderPage>
      <ProviderPageHeader
        actions={
          isEditing ? undefined : (
            <>
              <ProviderLink
                className={buttonVariants({ variant: "outline" })}
                to="/provider/profile/preview"
              >
                <Icon aria-hidden="true" icon={ViewIcon} />
                {t("preview.open")}
              </ProviderLink>
              <Button onClick={() => setIsEditing(true)} variant="outline">
                <Icon aria-hidden="true" icon={Edit02Icon} />
                {t("profile.edit")}
              </Button>
            </>
          )
        }
        description={t("profile.description")}
        title={t("profile.title")}
      />

      {isEditing ? (
        <ProfileEditForm identity={identity} onDone={() => setIsEditing(false)} />
      ) : (
        <ProfileView identity={identity} />
      )}
    </ProviderPage>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-app-section">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4 py-2.5">
      <dt className="w-36 shrink-0 text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 flex-1 text-sm font-medium break-words">{value}</dd>
    </div>
  );
}

function ProfileView({ identity }: { identity: ProviderIdentity }) {
  const { t } = useTranslation("provider");

  return (
    <div className="mt-8 space-y-4">
      <SectionCard title={t("profile.sections.identity")}>
        <dl className="divide-y divide-border">
          <InfoRow
            label={t("profile.fields.type")}
            value={t(
              identity.providerType === "business"
                ? "profile.fields.typeBusiness"
                : "profile.fields.typeIndividual",
            )}
          />
          <InfoRow label={t("profile.fields.displayName")} value={identity.displayName} />
          {identity.businessName ? (
            <InfoRow label={t("profile.fields.businessName")} value={identity.businessName} />
          ) : null}
          <InfoRow label={t("profile.fields.bio")} value={identity.bio ?? t("profile.empty.bio")} />
        </dl>
      </SectionCard>

      <SectionCard title={t("profile.sections.professional")}>
        <dl className="divide-y divide-border">
          <InfoRow
            label={t("profile.fields.experience")}
            value={
              identity.yearsOfExperience === null
                ? t("profile.empty.experience")
                : String(identity.yearsOfExperience)
            }
          />
          <InfoRow
            label={t("profile.fields.workStyle")}
            value={t(
              identity.worksIndividually
                ? "profile.fields.workStyleSolo"
                : "profile.fields.workStyleTeam",
            )}
          />
          {!identity.worksIndividually && identity.teamSize !== null ? (
            <InfoRow label={t("profile.fields.teamSize")} value={String(identity.teamSize)} />
          ) : null}
          <InfoRow
            label={t("profile.fields.skills")}
            value={
              identity.skills.length > 0 ? identity.skills.join(", ") : t("profile.empty.skills")
            }
          />
        </dl>
      </SectionCard>

      <VerificationCard identity={identity} />
    </div>
  );
}

const statusTone: Record<VerificationStatus, string> = {
  verified: "bg-success-soft text-success-foreground",
  pending: "bg-warning-soft text-warning-foreground",
  unverified: "bg-muted text-muted-foreground",
};

function StatusBadge({ status }: { status: VerificationStatus }) {
  const { t } = useTranslation("provider");
  const label =
    status === "verified"
      ? t("profile.verification.statusVerified")
      : status === "pending"
        ? t("profile.verification.statusPending")
        : t("profile.verification.statusUnverified");

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusTone[status]}`}
    >
      {status === "verified" ? (
        <Icon aria-hidden="true" className="size-3.5" icon={CheckmarkCircle02Icon} />
      ) : null}
      {label}
    </span>
  );
}

function VerificationCard({ identity }: { identity: ProviderIdentity }) {
  const { t } = useTranslation("provider");
  const levels = [
    {
      id: "phone" as const,
      label: t("profile.verification.phone"),
      status: identity.verification.phone,
      hint: identity.verification.phone === "verified" ? null : t("profile.verification.phoneHint"),
      action:
        identity.verification.phone === "verified" ? null : (
          <LocalizedLink
            className={buttonVariants({ size: "sm", variant: "outline" })}
            to="/profile#personal"
          >
            {t("profile.verification.verifyPhone")}
          </LocalizedLink>
        ),
    },
    {
      id: "identity" as const,
      label: t("profile.verification.identity"),
      status: identity.verification.identity,
      hint: t("profile.verification.futureHint"),
      action: null,
    },
    {
      id: "business" as const,
      label: t("profile.verification.business"),
      status: identity.verification.business,
      hint: t("profile.verification.futureHint"),
      action: null,
    },
  ];

  return (
    <SectionCard title={t("profile.sections.verification")}>
      <p className="-mt-1 mb-4 text-sm text-muted-foreground">
        {t("profile.verification.description")}
      </p>
      <ul className="divide-y divide-border">
        {levels.map((level) => (
          <li className="flex items-center justify-between gap-4 py-3" key={level.id}>
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-medium">
                {level.label}
                <StatusBadge status={level.status} />
              </p>
              {level.hint ? (
                <p className="mt-0.5 text-sm text-muted-foreground">{level.hint}</p>
              ) : null}
            </div>
            {level.action}
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function ProfileEditForm({ identity, onDone }: { identity: ProviderIdentity; onDone: () => void }) {
  const { t } = useTranslation("provider");
  const toMessage = useValidationErrorMessage();
  const updateMutation = useUpdateProviderIdentity();
  const { control, register, handleSubmit, watch, formState } = useForm<ProviderProfileFormValues>({
    resolver: zodResolver(providerProfileFormSchema),
    defaultValues: profileFormDefaults(identity),
    mode: "onSubmit",
  });
  const providerType = watch("providerType");
  const workStyle = watch("workStyle");

  const onSubmit = handleSubmit((values) => {
    updateMutation.mutate(buildIdentityPatch(values), {
      onSuccess: () => {
        toastManager.add({ title: t("profile.saved"), type: "success" });
        onDone();
      },
      onError: () => {
        toastManager.add({ title: t("profile.saveError"), type: "error" });
      },
    });
  });

  return (
    <form className="mt-8 space-y-4" noValidate onSubmit={onSubmit}>
      <SectionCard title={t("profile.sections.identity")}>
        <div className="flex flex-col gap-6">
          <Controller
            control={control}
            name="providerType"
            render={({ field }) => (
              <RadioGroup
                aria-label={t("profile.fields.type")}
                onValueChange={(value) => field.onChange(value)}
                ref={field.ref}
                value={field.value ?? null}
              >
                <OnboardingChoiceCard
                  description={t("onboarding.identity.typeIndividualDescription")}
                  icon={UserCircleIcon}
                  title={t("profile.fields.typeIndividual")}
                  value="individual"
                />
                <OnboardingChoiceCard
                  description={t("onboarding.identity.typeBusinessDescription")}
                  icon={Building06Icon}
                  title={t("profile.fields.typeBusiness")}
                  value="business"
                />
              </RadioGroup>
            )}
          />
          <ProviderTextField
            autoComplete="name"
            error={toMessage(formState.errors.displayName?.message)}
            label={t("profile.fields.displayName")}
            {...register("displayName")}
          />
          {providerType === "business" ? (
            <ProviderTextField
              autoComplete="organization"
              error={toMessage(formState.errors.businessName?.message)}
              label={t("profile.fields.businessName")}
              {...register("businessName")}
            />
          ) : null}
          <ProviderTextArea
            error={toMessage(formState.errors.bio?.message)}
            label={t("profile.fields.bio")}
            rows={4}
            {...register("bio")}
          />
        </div>
      </SectionCard>

      <SectionCard title={t("profile.sections.professional")}>
        <div className="flex flex-col gap-6">
          <Controller
            control={control}
            name="workStyle"
            render={({ field }) => (
              <RadioGroup
                aria-label={t("profile.fields.workStyle")}
                onValueChange={(value) => field.onChange(value)}
                ref={field.ref}
                value={field.value ?? null}
              >
                <OnboardingChoiceCard
                  description={t("onboarding.professional.soloDescription")}
                  icon={Wrench01Icon}
                  title={t("profile.fields.workStyleSolo")}
                  value="solo"
                />
                <OnboardingChoiceCard
                  description={t("onboarding.professional.teamDescription")}
                  icon={UserMultiple02Icon}
                  title={t("profile.fields.workStyleTeam")}
                  value="team"
                />
              </RadioGroup>
            )}
          />
          <ProviderTextField
            error={toMessage(formState.errors.yearsOfExperience?.message)}
            inputMode="numeric"
            label={t("profile.fields.experience")}
            {...register("yearsOfExperience")}
          />
          {workStyle === "team" ? (
            <ProviderTextField
              error={toMessage(formState.errors.teamSize?.message)}
              inputMode="numeric"
              label={t("profile.fields.teamSize")}
              {...register("teamSize")}
            />
          ) : null}
          <ProviderTextField
            description={t("onboarding.professional.skillsHelp")}
            error={toMessage(formState.errors.skills?.message)}
            label={t("profile.fields.skills")}
            {...register("skills")}
          />
        </div>
      </SectionCard>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button disabled={updateMutation.isPending} onClick={onDone} type="button" variant="ghost">
          {t("profile.cancel")}
        </Button>
        <Button className="sm:min-w-32" isLoading={updateMutation.isPending} type="submit">
          {t("profile.save")}
        </Button>
      </div>
    </form>
  );
}
