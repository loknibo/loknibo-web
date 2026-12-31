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
import { Button, buttonVariants } from "@/components/ui/button";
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
import { useLocale } from "@/i18n/use-locale";

import { ProviderCard } from "../components/provider-card";
import { ProviderCover } from "../components/provider-cover";
import { ProviderGallery } from "../components/provider-gallery";
import { ServicePrice } from "../components/service-price";
import { VerifiedBadge } from "../components/verified-badge";
import { useSavedProviderIds, useToggleSavedProvider } from "../hooks/use-saved-providers";
import { useProviderQuery, useSearchQuery } from "../hooks/use-seeker-discovery";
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
        <LocalizedLink
          className={buttonVariants({ className: "mt-6", size: "lg", variant: "outline" })}
          to="/seeker/search"
        >
          {t("seeker:profile.backToSearch")}
        </LocalizedLink>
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
  const categoryNames = provider.categorySlugs.map((slug) =>
    t(`seeker:categories.items.${slug}`, { defaultValue: slug }),
  );
  const offeringGroups = groupOfferingsByCategory(provider.offerings);
  // The provider's own first published photo doubles as the profile cover; a
  // provider without photos keeps the generated category banner.
  const coverItem = provider.portfolio.find((item) => item.mediaType === "image") ?? null;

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

  const requestHref = `/seeker/requests/new?providerId=${provider.id}` as const;

  const ratingSummary =
    provider.rating === null ? (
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
    );

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-5 sm:px-8 sm:pt-8">
      {coverItem ? (
        <div className="photo-frame h-40 rounded-3xl sm:h-56 lg:h-72">
          <img alt="" decoding="async" src={coverItem.mediaUrl} />
        </div>
      ) : (
        <ProviderCover
          categorySlug={provider.primaryCategorySlug}
          className="h-40 rounded-3xl sm:h-56 lg:h-72"
          iconClassName="-end-4 -bottom-10 size-44 sm:size-60"
        />
      )}

      <div className="grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <header className="rise-in px-1 sm:px-2">
            <span
              aria-hidden="true"
              className="relative z-10 -mt-12 grid size-24 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-soft text-3xl font-semibold text-brand-primary shadow-sm ring-4 ring-background sm:-mt-14 sm:size-28"
            >
              {provider.avatarUrl ? (
                <img alt="" className="size-full object-cover" src={provider.avatarUrl} />
              ) : (
                initials(provider.name)
              )}
            </span>

            <div className="mt-4 flex items-center gap-2">
              <h1 className="text-app-title text-balance">{provider.name}</h1>
              {provider.verified ? (
                <VerifiedBadge
                  focusable
                  iconClassName="size-6"
                  label={t("seeker:providers.verified")}
                />
              ) : null}
            </div>

            <ul className="mt-3 flex flex-wrap gap-2">
              {categoryNames.map((name) => (
                <li
                  className="rounded-full bg-brand-soft/60 px-3 py-1 text-sm font-medium text-brand-text"
                  key={name}
                >
                  {name}
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              {ratingSummary}
              {provider.experienceYears ? (
                <span>{t("seeker:profile.experience", { count: provider.experienceYears })}</span>
              ) : null}
              <span className="inline-flex items-center gap-1">
                <Icon aria-hidden="true" className="size-4" icon={Location01Icon} />
                {provider.serviceAreaLabel}
              </span>
            </div>

            <div className="mt-6 flex gap-2 lg:hidden">
              <LocalizedLink
                className={buttonVariants({ className: "flex-1", size: "lg" })}
                to={requestHref}
              >
                {t("seeker:profile.requestService")}
              </LocalizedLink>
              {moreMenu}
            </div>
          </header>

          <div className="mt-10">
            <ProfileSection labelledById="about-heading" title={t("seeker:profile.aboutTitle")}>
              <p
                className={cn(
                  "max-w-prose text-base leading-7 text-pretty",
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
                <div className="space-y-6">
                  {offeringGroups.map((group) => (
                    <div key={group.categorySlug}>
                      {offeringGroups.length > 1 ? (
                        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
                          {t(`seeker:categories.items.${group.categorySlug}`, {
                            defaultValue: group.categorySlug,
                          })}
                        </h3>
                      ) : null}
                      <ul className="divide-y divide-border overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/10">
                        {group.offerings.map((offering) => (
                          <li
                            className="grid grid-cols-[1fr_auto] items-start gap-x-6 px-5 py-4 sm:px-6 sm:py-5"
                            key={offering.id}
                          >
                            <div className="min-w-0">
                              <p className="font-medium">
                                {t(`seeker:services.items.${offering.serviceSlug}`, {
                                  defaultValue: offering.serviceSlug,
                                })}
                              </p>
                              {offering.description ? (
                                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                  {offering.description}
                                </p>
                              ) : null}
                            </div>
                            <ServicePrice locale={appLocale} pricing={offering} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </ProfileSection>

            <ProviderGallery items={provider.portfolio} />

            <ProfileSection
              labelledById="coverage-heading"
              title={t("seeker:profile.coverageTitle")}
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <ul className="flex flex-wrap content-start gap-2">
                  {provider.serviceAreas.map((area) => (
                    <li
                      className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm text-foreground"
                      key={area}
                    >
                      <Icon
                        aria-hidden="true"
                        className="size-3.5 text-muted-foreground"
                        icon={Location01Icon}
                      />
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

            <ProviderReviews locale={locale} provider={provider} />
          </div>
        </div>

        <aside aria-label={t("seeker:profile.summaryLabel")} className="hidden lg:block">
          <div className="sticky top-24 mt-8 space-y-5 rounded-3xl bg-card p-6 ring-1 ring-foreground/10">
            {provider.rating === null ? (
              <p className="text-sm text-muted-foreground">{t("seeker:providers.noReviews")}</p>
            ) : (
              <div className="flex items-baseline gap-2">
                <Icon
                  aria-hidden="true"
                  className="size-5 self-center text-warning"
                  icon={StarIcon}
                />
                <span className="text-3xl font-semibold tracking-tight tabular-nums">
                  {formatRating(provider.rating, locale)}
                </span>
                <a
                  className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                  href="#reviews"
                >
                  {t("seeker:providers.reviews", { count: provider.reviewCount })}
                </a>
              </div>
            )}
            <dl className="space-y-3 border-t border-border pt-5 text-sm">
              <div className="flex items-start gap-2.5">
                <dt className="sr-only">{t("seeker:profile.coverageTitle")}</dt>
                <Icon
                  aria-hidden="true"
                  className="mt-0.5 size-4 text-muted-foreground"
                  icon={Location01Icon}
                />
                <dd>{provider.serviceAreaLabel}</dd>
              </div>
              {provider.availabilityNote ? (
                <div className="flex items-start gap-2.5">
                  <dt className="sr-only">{t("seeker:profile.availabilityTitle")}</dt>
                  <Icon
                    aria-hidden="true"
                    className="mt-0.5 size-4 text-muted-foreground"
                    icon={Clock01Icon}
                  />
                  <dd>{provider.availabilityNote}</dd>
                </div>
              ) : null}
            </dl>
            <div className="flex gap-2">
              <LocalizedLink
                className={buttonVariants({ className: "flex-1", size: "lg" })}
                to={requestHref}
              >
                {t("seeker:profile.requestService")}
              </LocalizedLink>
              {moreMenu}
            </div>
          </div>
        </aside>
      </div>

      <RelatedProviders provider={provider} />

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

// Only stored reviews are listed. A provider can carry a rating and count from
// the backend while no written reviews are exposed; say so rather than "No
// reviews yet", which would contradict the rating shown above.
function ProviderReviews({ provider, locale }: { provider: ProviderProfile; locale: string }) {
  const { t } = useTranslation("seeker");

  return (
    <section
      aria-labelledby="reviews-heading"
      className="scroll-mt-24 border-t border-border py-10"
      id="reviews"
    >
      <h2 className="text-app-section mb-5" id="reviews-heading">
        {t("profile.reviewsTitle")}
      </h2>
      {provider.rating !== null ? (
        <div className="mb-6 flex items-baseline gap-2">
          <span className="text-4xl font-semibold tracking-tight tabular-nums">
            {formatRating(provider.rating, locale)}
          </span>
          <span className="text-sm text-muted-foreground">
            {t("profile.ratingOutOf")} · {t("providers.reviews", { count: provider.reviewCount })}
          </span>
        </div>
      ) : null}
      {provider.reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {provider.rating === null ? t("profile.noReviews") : t("profile.reviewsUnavailable")}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {provider.reviews.map((review) => (
            <li className="rounded-3xl bg-muted/50 p-5" key={review.id}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="grid size-9 place-items-center rounded-full bg-background text-xs font-medium"
                  >
                    {initials(review.reviewerName)}
                  </span>
                  <p className="text-sm font-medium">{review.reviewerName}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm tabular-nums">
                  <Icon aria-hidden="true" className="size-3.5 text-warning" icon={StarIcon} />
                  {review.rating.toLocaleString(locale)}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-foreground">{review.comment}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                {new Date(review.createdAt).toLocaleDateString(locale, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Other providers in the same primary category, from the same discovery
// search the seeker would run. Hidden while loading, on error, or when there is
// no one else to show, so the profile never ends on an empty block.
function RelatedProviders({ provider }: { provider: ProviderProfile }) {
  const { t } = useTranslation("seeker");
  const { data } = useSearchQuery({ category: [provider.primaryCategorySlug] });
  const related = (data?.providers ?? []).filter((item) => item.id !== provider.id).slice(0, 3);

  if (related.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-heading" className="mt-6 border-t border-border pt-10">
      <h2 className="text-app-section mb-5" id="related-heading">
        {t("profile.relatedTitle")}
      </h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((item) => (
          <li key={item.id}>
            <ProviderCard provider={item} />
          </li>
        ))}
      </ul>
    </section>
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
    <section aria-labelledby={labelledById} className="border-t border-border py-10">
      <h2 className="text-app-section mb-5" id={labelledById}>
        {title}
        {typeof count === "number" ? (
          <span className="ms-1.5 font-normal text-muted-foreground tabular-nums">{count}</span>
        ) : null}
      </h2>
      {children}
    </section>
  );
}
