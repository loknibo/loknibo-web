import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";

import {
  Bookmark02Icon,
  CheckmarkBadge01Icon,
  Clock01Icon,
  Share08Icon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { toastManager } from "@/components/ui/toast";

import { useSavedProviderIds, useToggleSavedProvider } from "../hooks/use-saved-providers";
import { useProviderQuery } from "../hooks/use-seeker-discovery";
import type { ProviderProfile } from "../types";

const routeApi = getRouteApi("/$locale/_authenticated/seeker/providers/$providerId");

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function SeekerProviderPage() {
  const { t, i18n } = useTranslation(["seeker", "common"]);
  const { providerId } = routeApi.useParams();
  const { data: provider, error, isLoading, refetch } = useProviderQuery(providerId);
  const { data: savedIds } = useSavedProviderIds();
  const toggleSaved = useToggleSavedProvider();
  const [reportOpen, setReportOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-6" aria-busy="true" role="status">
        <span className="sr-only">{t("common:loading")}</span>
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="mt-4 h-40 rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-6">
        <ErrorState
          action={{ label: t("seeker:states.retry"), onClick: () => void refetch() }}
          dismissLabel={t("common:dismiss")}
          message={t("seeker:states.providersError")}
          onDismiss={() => void refetch()}
          title={t("seeker:states.providersErrorTitle")}
        />
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("seeker:profile.notFoundTitle")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("seeker:profile.notFound")}</p>
        <Button className="mt-6" render={<LocalizedLink to="/seeker/search" />} variant="outline">
          {t("seeker:profile.backToSearch")}
        </Button>
      </div>
    );
  }

  const isSaved = savedIds?.includes(provider.id) ?? false;

  const share = async () => {
    const url = typeof window === "undefined" ? "" : window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: provider.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        toastManager.add({ title: t("seeker:profile.shareCopied"), type: "success" });
      }
    } catch {
      // The user dismissed the share sheet, or sharing is unavailable; nothing
      // to recover from.
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-6 sm:py-10">
      <ProviderHeader
        locale={i18n.language}
        onReport={() => setReportOpen(true)}
        onShare={() => void share()}
        onToggleSave={() => toggleSaved.mutate({ providerId: provider.id, saved: !isSaved })}
        provider={provider}
        saveDisabled={toggleSaved.isPending}
        saved={isSaved}
      />

      <ProfileSection title={t("seeker:profile.aboutTitle")}>
        <p className="text-sm leading-6 text-muted-foreground">
          {provider.about || t("seeker:profile.noAbout")}
        </p>
      </ProfileSection>

      <ProfileSection title={t("seeker:profile.servicesTitle")}>
        {provider.services.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("seeker:profile.noServices")}</p>
        ) : (
          <ul className="divide-y divide-border">
            {provider.services.map((service) => (
              <li
                className="flex items-start justify-between gap-4 py-3 first:pt-0"
                key={service.id}
              >
                <div className="min-w-0">
                  <p className="font-medium">{service.name}</p>
                  {service.description ? (
                    <p className="mt-0.5 text-sm text-muted-foreground">{service.description}</p>
                  ) : null}
                </div>
                <p className="shrink-0 text-sm font-medium">
                  {service.price === null
                    ? t("seeker:providers.quote")
                    : t("seeker:providers.from", {
                        price: service.price.toLocaleString(i18n.language),
                      })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </ProfileSection>

      <ProfileSection title={t("seeker:profile.coverageTitle")}>
        <ul className="flex flex-wrap gap-2">
          {provider.serviceAreas.map((area) => (
            <li
              className="rounded-full border border-input px-3 py-1 text-sm text-muted-foreground"
              key={area}
            >
              {area}
            </li>
          ))}
        </ul>
      </ProfileSection>

      {provider.availabilityNote ? (
        <ProfileSection title={t("seeker:profile.availabilityTitle")}>
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Icon aria-hidden="true" className="text-brand-primary" icon={Clock01Icon} />
            {provider.availabilityNote}
          </p>
        </ProfileSection>
      ) : null}

      <ProfileSection title={t("seeker:profile.reviewsTitle")}>
        {provider.reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("seeker:profile.noReviews")}</p>
        ) : (
          <ul className="space-y-4">
            {provider.reviews.map((review) => (
              <li className="border-border border-b pb-4 last:border-0 last:pb-0" key={review.id}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{review.reviewerName}</p>
                  <span className="inline-flex items-center gap-1 text-sm">
                    <Icon aria-hidden="true" className="size-4 text-warning" icon={StarIcon} />
                    {review.rating.toLocaleString(i18n.language)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{review.comment}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(review.createdAt).toLocaleDateString(i18n.language, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </ProfileSection>

      <AlertDialog onOpenChange={setReportOpen} open={reportOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("seeker:profile.reportComingTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("seeker:profile.reportComingBody")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setReportOpen(false)}>
              {t("seeker:profile.close")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ProviderHeader({
  provider,
  saved,
  saveDisabled,
  onToggleSave,
  onShare,
  onReport,
  locale,
}: {
  provider: ProviderProfile;
  saved: boolean;
  saveDisabled: boolean;
  onToggleSave: () => void;
  onShare: () => void;
  onReport: () => void;
  locale: string;
}) {
  const { t } = useTranslation("seeker");

  return (
    <Card className="gap-4 p-5">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-soft/50 text-lg font-semibold text-brand-primary"
        >
          {provider.avatarUrl ? (
            <img alt="" className="size-16 rounded-full object-cover" src={provider.avatarUrl} />
          ) : (
            initials(provider.name)
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h1 className="truncate text-xl font-semibold tracking-tight">{provider.name}</h1>
            {provider.verified ? (
              <Icon
                aria-label={t("providers.verified")}
                className="size-5 shrink-0 text-brand-primary"
                icon={CheckmarkBadge01Icon}
                role="img"
              />
            ) : null}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {provider.rating === null ? (
              <span>{t("providers.noReviews")}</span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Icon aria-hidden="true" className="size-4 text-warning" icon={StarIcon} />
                <span className="font-medium text-foreground">
                  {provider.rating.toLocaleString(locale)}
                </span>
                {t("providers.reviews", { count: provider.reviewCount })}
              </span>
            )}
            {provider.experienceYears ? (
              <span>{t("profile.experience", { count: provider.experienceYears })}</span>
            ) : null}
            <span>{provider.serviceAreaLabel}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          className="flex-1 sm:flex-none"
          render={<LocalizedLink to={`/seeker/requests/new?providerId=${provider.id}`} />}
        >
          {t("profile.requestService")}
        </Button>
        <Button
          aria-pressed={saved}
          className={cn(saved && "text-brand-primary")}
          disabled={saveDisabled}
          onClick={onToggleSave}
          type="button"
          variant="outline"
        >
          <Icon
            aria-hidden="true"
            className={cn(saved && "fill-current opacity-100")}
            icon={Bookmark02Icon}
          />
          {saved ? t("providers.saved") : t("providers.save")}
        </Button>
        <Button onClick={onShare} type="button" variant="outline">
          <Icon aria-hidden="true" icon={Share08Icon} />
          {t("profile.share")}
        </Button>
        <Button onClick={onReport} type="button" variant="ghost">
          {t("profile.report")}
        </Button>
      </div>
    </Card>
  );
}

function ProfileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-base font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
