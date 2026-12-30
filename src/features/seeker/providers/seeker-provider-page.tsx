import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";

import {
  Bookmark01Icon,
  Clock01Icon,
  Flag02Icon,
  Location01Icon,
  MoreHorizontalIcon,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { toastManager } from "@/components/ui/toast";
import type { Locale } from "@/i18n/locales";
import { useLocale } from "@/i18n/use-locale";
import { formatTaka } from "@/utils/locale-formatters";

import { ProviderCover } from "../components/provider-cover";
import { VerifiedBadge } from "../components/verified-badge";
import { useSavedProviderIds, useToggleSavedProvider } from "../hooks/use-saved-providers";
import { useProviderQuery } from "../hooks/use-seeker-discovery";
import type { ProviderProfile, ProviderServiceOffering } from "../types";

const routeApi = getRouteApi("/$locale/_authenticated/seeker/providers/$providerId");

const whitespacePattern = /\s+/;

function initials(name: string): string {
  return name
    .split(whitespacePattern)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatRating(rating: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(rating);
}

export function SeekerProviderPage() {
  const { t, i18n } = useTranslation(["seeker", "common"]);
  const { providerId } = routeApi.useParams();
  const { data: provider, error, isLoading, refetch } = useProviderQuery(providerId);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-6" aria-busy="true" role="status">
        <span className="sr-only">{t("common:loading")}</span>
        <Skeleton className="h-32 rounded-3xl sm:h-44" />
        <Skeleton className="-mt-10 ms-4 size-20 rounded-full ring-4 ring-background sm:size-24" />
        <Skeleton className="mt-4 h-7 w-56 rounded-xl" />
        <Skeleton className="mt-3 h-40 rounded-2xl" />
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

  return <ProviderProfileView locale={i18n.language} provider={provider} />;
}

function ProviderProfileView({ provider, locale }: { provider: ProviderProfile; locale: string }) {
  const { t } = useTranslation(["seeker", "common"]);
  const appLocale = useLocale();
  const { data: savedIds } = useSavedProviderIds();
  const toggleSaved = useToggleSavedProvider();
  const [reportOpen, setReportOpen] = useState(false);

  const isSaved = savedIds?.includes(provider.id) ?? false;
  const categoryName = t(`seeker:categories.items.${provider.primaryCategorySlug}`, {
    defaultValue: provider.primaryCategorySlug,
  });
  const offeringGroups = groupOfferingsByCategory(provider.offerings);

  const toggleSave = () => {
    const next = !isSaved;
    toggleSaved.mutate(
      { providerId: provider.id, saved: next },
      {
        onSuccess: () =>
          toastManager.add({
            title: next ? t("seeker:providers.saved") : t("seeker:providers.removed"),
            type: "success",
          }),
      },
    );
  };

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

  const moreMenu = (
    <ProviderMoreMenu
      isSaved={isSaved}
      onReport={() => setReportOpen(true)}
      onShare={() => void share()}
      onToggleSave={toggleSave}
      saveDisabled={toggleSaved.isPending}
    />
  );

  const requestButton = (fullWidth: boolean) => (
    <Button
      className={cn(fullWidth && "flex-1")}
      render={<LocalizedLink to={`/seeker/requests/new?providerId=${provider.id}`} />}
      size="lg"
    >
      {t("seeker:profile.requestService")}
    </Button>
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 sm:px-6 sm:pt-8">
      <ProviderCover
        categorySlug={provider.primaryCategorySlug}
        className="h-32 rounded-3xl sm:h-44"
        iconClassName="-end-4 -bottom-8 size-40 sm:size-48"
      />

      <header className="px-1 sm:px-2">
        <div className="flex items-end justify-between gap-4">
          <span
            aria-hidden="true"
            className="relative z-10 -mt-10 grid size-20 shrink-0 place-items-center rounded-full bg-brand-soft text-2xl font-semibold text-brand-primary shadow-sm ring-4 ring-background sm:-mt-12 sm:size-24"
          >
            {provider.avatarUrl ? (
              <img
                alt=""
                className="size-20 rounded-full object-cover sm:size-24"
                src={provider.avatarUrl}
              />
            ) : (
              initials(provider.name)
            )}
          </span>
          <div className="hidden items-center gap-2 sm:flex">
            {requestButton(false)}
            {moreMenu}
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              {provider.name}
            </h1>
            {provider.verified ? (
              <VerifiedBadge
                focusable
                iconClassName="size-5"
                label={t("seeker:providers.verified")}
              />
            ) : null}
          </div>
          <p className="mt-1 text-base text-muted-foreground">{categoryName}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
            {provider.rating === null ? (
              <span>{t("seeker:providers.noReviews")}</span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Icon aria-hidden="true" className="size-4 text-warning" icon={StarIcon} />
                <span className="font-medium text-foreground tabular-nums">
                  {formatRating(provider.rating, locale)}
                </span>
                <a className="underline-offset-4 hover:underline" href="#reviews">
                  {t("seeker:providers.reviews", { count: provider.reviewCount })}
                </a>
              </span>
            )}
            {provider.experienceYears ? (
              <span>{t("seeker:profile.experience", { count: provider.experienceYears })}</span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <Icon aria-hidden="true" className="size-4" icon={Location01Icon} />
              {provider.serviceAreaLabel}
            </span>
          </div>
        </div>

        <div className="mt-5 flex gap-2 sm:hidden">
          {requestButton(true)}
          {moreMenu}
        </div>
      </header>

      <div className="mt-8">
        <ProfileSection labelledById="about-heading" title={t("seeker:profile.aboutTitle")}>
          <p
            className={cn(
              "text-sm leading-6 sm:text-base sm:leading-7",
              provider.about ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {provider.about || t("seeker:profile.noAbout")}
          </p>
        </ProfileSection>

        <ProfileSection
          count={provider.offerings.length || undefined}
          labelledById="services-heading"
          title={t("seeker:profile.servicesTitle")}
        >
          {provider.offerings.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("seeker:profile.noServices")}</p>
          ) : (
            <div className="space-y-5">
              {offeringGroups.map((group) => (
                <div key={group.categorySlug}>
                  <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                    {t(`seeker:categories.items.${group.categorySlug}`, {
                      defaultValue: group.categorySlug,
                    })}
                  </h3>
                  <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
                    {group.offerings.map((offering) => (
                      <li
                        className="grid grid-cols-[1fr_auto] items-start gap-x-4 px-4 py-3.5 sm:px-5 sm:py-4"
                        key={offering.id}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium sm:text-base">
                            {t(`seeker:services.items.${offering.serviceSlug}`, {
                              defaultValue: offering.serviceSlug,
                            })}
                          </p>
                          {offering.description ? (
                            <p className="mt-0.5 text-sm text-muted-foreground">
                              {offering.description}
                            </p>
                          ) : null}
                        </div>
                        <OfferingPrice locale={appLocale} offering={offering} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </ProfileSection>

        <ProfileSection labelledById="coverage-heading" title={t("seeker:profile.coverageTitle")}>
          <div className="grid gap-6 sm:grid-cols-2">
            <ul className="flex flex-wrap gap-2">
              {provider.serviceAreas.map((area) => (
                <li className="rounded-full bg-muted px-3 py-1 text-sm text-foreground" key={area}>
                  {area}
                </li>
              ))}
            </ul>
            {provider.availabilityNote ? (
              <div>
                <h3 className="mb-2 text-sm font-medium">
                  {t("seeker:profile.availabilityTitle")}
                </h3>
                <p className="inline-flex items-center gap-2 text-sm text-foreground">
                  <Icon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                    icon={Clock01Icon}
                  />
                  {provider.availabilityNote}
                </p>
              </div>
            ) : null}
          </div>
        </ProfileSection>

        <section
          aria-labelledby="reviews-heading"
          className="scroll-mt-24 border-t border-border py-7"
          id="reviews"
        >
          <h2 className="mb-4 text-lg font-semibold tracking-tight" id="reviews-heading">
            {t("seeker:profile.reviewsTitle")}
          </h2>
          {provider.reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("seeker:profile.noReviews")}</p>
          ) : (
            <>
              {provider.rating !== null ? (
                <div className="mb-5 flex items-baseline gap-2">
                  <span className="text-3xl font-semibold tabular-nums">
                    {formatRating(provider.rating, locale)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {t("seeker:profile.ratingOutOf")} ·{" "}
                    {t("seeker:providers.reviews", { count: provider.reviewCount })}
                  </span>
                </div>
              ) : null}
              <ul className="divide-y divide-border">
                {provider.reviews.map((review) => (
                  <li className="py-4 first:pt-0" key={review.id}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="grid size-8 place-items-center rounded-full bg-muted text-xs font-medium"
                        >
                          {initials(review.reviewerName)}
                        </span>
                        <p className="text-sm font-medium">{review.reviewerName}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString(locale, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1">
                      <Icon aria-hidden="true" className="size-3.5 text-warning" icon={StarIcon} />
                      <span className="text-sm tabular-nums">
                        {review.rating.toLocaleString(locale)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-foreground">{review.comment}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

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

// Groups a provider's offerings by category for the profile, preserving the
// order offerings arrive in (the backend boundary orders them by the category
// seed). A provider spanning several categories shows one group per category.
function groupOfferingsByCategory(
  offerings: ProviderServiceOffering[],
): Array<{ categorySlug: string; offerings: ProviderServiceOffering[] }> {
  const groups = new Map<string, ProviderServiceOffering[]>();
  for (const offering of offerings) {
    const existing = groups.get(offering.categorySlug);
    if (existing) {
      existing.push(offering);
    } else {
      groups.set(offering.categorySlug, [offering]);
    }
  }
  return Array.from(groups, ([categorySlug, items]) => ({ categorySlug, offerings: items }));
}

// Renders an offering's price by its explicit pricing type: a fixed amount, a
// "from" starting amount, or a quote-required pill. Never presents a starting
// price as a guaranteed total, and never shows a quote offering as free.
function OfferingPrice({
  offering,
  locale,
}: {
  offering: ProviderServiceOffering;
  locale: Locale;
}) {
  const { t } = useTranslation("seeker");

  if (offering.pricingType === "quote" || offering.price === null) {
    return (
      <span className="self-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
        {t("providers.quote")}
      </span>
    );
  }

  const amount = formatTaka(locale, offering.price);
  return (
    <div className="shrink-0 text-end">
      <p className="font-semibold tabular-nums">
        {offering.pricingType === "starting" ? t("providers.from", { price: amount }) : amount}
      </p>
      {offering.priceUnit ? (
        <p className="text-xs text-muted-foreground">
          {t(`providers.priceUnit.${offering.priceUnit}`)}
        </p>
      ) : null}
    </div>
  );
}

function ProviderMoreMenu({
  isSaved,
  saveDisabled,
  onToggleSave,
  onShare,
  onReport,
}: {
  isSaved: boolean;
  saveDisabled: boolean;
  onToggleSave: () => void;
  onShare: () => void;
  onReport: () => void;
}) {
  const { t } = useTranslation("seeker");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label={t("profile.moreActions")}
            size="icon-lg"
            type="button"
            variant="outline"
          />
        }
      >
        <Icon aria-hidden="true" icon={MoreHorizontalIcon} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem disabled={saveDisabled} onClick={onToggleSave}>
          <Icon
            aria-hidden="true"
            className={cn(isSaved && "fill-current text-brand-primary")}
            icon={Bookmark01Icon}
          />
          <span>{isSaved ? t("providers.unsave") : t("providers.save")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onShare}>
          <Icon aria-hidden="true" icon={Share08Icon} />
          <span>{t("profile.share")}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onReport}>
          <Icon aria-hidden="true" icon={Flag02Icon} />
          <span>{t("profile.report")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProfileSection({
  title,
  count,
  labelledById,
  children,
}: {
  title: string;
  count?: number;
  labelledById: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={labelledById} className="border-t border-border py-7">
      <h2 className="mb-4 text-lg font-semibold tracking-tight" id={labelledById}>
        {title}
        {typeof count === "number" ? (
          <span className="ms-1.5 font-normal text-muted-foreground tabular-nums">{count}</span>
        ) : null}
      </h2>
      {children}
    </section>
  );
}
