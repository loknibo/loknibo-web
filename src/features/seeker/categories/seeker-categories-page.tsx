import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { CheckmarkBadge01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { SeeAllLink } from "@/components/common/see-all-link";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { NumberedSteps } from "../../marketing/components/numbered-steps";
import { AreaBand } from "../components/area-band";
import { CategoryCard } from "../components/category-card";
import { CategoryTile } from "../components/category-tile";
import { LocationSelector } from "../components/location-selector";
import { ProviderCard } from "../components/provider-card";
import { ProviderCardSkeleton } from "../components/provider-card-skeleton";
import { SeekerLink } from "../components/seeker-link";
import { SeekerSearchField } from "../components/seeker-search-field";
import { WorkStrip } from "../components/work-strip";
import {
  useCatalogServicesQuery,
  useCategoriesQuery,
  useSearchQuery,
  useServiceAreasQuery,
} from "../hooks/use-seeker-discovery";

const quickFindPillClassName =
  "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-input px-3 py-1.5 text-sm font-medium outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring";

export function SeekerCategoriesPage() {
  const { t } = useTranslation(["seeker", "common"]);
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const submitSearch = () => {
    const trimmed = query.trim();
    const search = trimmed ? `?q=${encodeURIComponent(trimmed)}` : "";
    void router.navigate({ href: getLocalizedPath(`/seeker/search${search}`, locale) });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
      <header>
        <div className="-ms-2 flex flex-wrap items-center gap-2">
          <LocationSelector />
        </div>
        <h1 className="text-app-title mt-5 sm:text-[2.75rem]">{t("seeker:explore.title")}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {t("seeker:explore.description")}
        </p>
      </header>

      <SeekerSearchField
        className="mt-6 max-w-2xl"
        onChange={setQuery}
        onSubmit={submitSearch}
        value={query}
      />

      <QuickFinds />

      <ExploreStats />

      <BrowseCategories />

      <MultiServiceRequestBand />

      <AreaBand />

      <TopRatedProviders />

      <WorkStrip />
    </div>
  );
}

function QuickFinds() {
  const { t } = useTranslation("seeker");

  return (
    <section aria-labelledby="explore-quickfinds-heading" className="mt-5">
      <h2 className="sr-only" id="explore-quickfinds-heading">
        {t("explore.quickFinds.title")}
      </h2>
      <div className="flex flex-wrap gap-2">
        <SeekerLink className={quickFindPillClassName} to="/seeker/search?verified=true">
          <Icon
            aria-hidden="true"
            className="size-4 text-brand-primary"
            icon={CheckmarkBadge01Icon}
          />
          {t("explore.quickFinds.verified")}
        </SeekerLink>
        <SeekerLink className={quickFindPillClassName} to="/seeker/search?rating=4.5">
          {t("explore.quickFinds.ratedHigh")}
        </SeekerLink>
        <SeekerLink className={quickFindPillClassName} to="/seeker/search?sort=rating">
          {t("explore.quickFinds.topRated")}
        </SeekerLink>
      </div>
    </section>
  );
}

function BrowseCategories() {
  const { t } = useTranslation(["seeker", "common"]);
  const { data: categories, error, isLoading, refetch } = useCategoriesQuery();
  const { data: catalog } = useCatalogServicesQuery();

  return (
    <section aria-labelledby="explore-categories-heading" className="mt-14">
      <h2 className="text-app-section" id="explore-categories-heading">
        {t("seeker:explore.categories.title")}
      </h2>
      <p className="mt-2 mb-6 max-w-2xl text-muted-foreground">
        {t("seeker:explore.categories.description")}
      </p>

      {isLoading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="status"
        >
          <span className="sr-only">{t("common:loading")}</span>
          {[0, 1, 2].map((item) => (
            <Skeleton className="h-72 rounded-3xl" key={item} />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          action={{ label: t("seeker:states.retry"), onClick: () => void refetch() }}
          dismissLabel={t("common:dismiss")}
          message={t("seeker:states.categoriesError")}
          onDismiss={() => void refetch()}
          title={t("seeker:states.categoriesErrorTitle")}
        />
      ) : !categories || categories.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
          {t("seeker:states.categoriesEmpty")}
        </p>
      ) : (
        <>
          {/* Phones get the compact tiles; the full cards need the width. */}
          <ul className="grid grid-cols-2 gap-3 sm:hidden">
            {categories.map((category) => (
              <li key={category.id}>
                <CategoryTile category={category} />
              </li>
            ))}
          </ul>
          <ul className="hidden grid-cols-2 gap-4 sm:grid lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.id}>
                <CategoryCard
                  category={category}
                  services={(catalog ?? []).filter(
                    (service) => service.categorySlug === category.slug,
                  )}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function TopRatedProviders() {
  const { t } = useTranslation(["seeker", "common"]);
  const { data, error, isLoading, refetch } = useSearchQuery({ sort: "rating" });

  // Only providers with a genuine rating, highest first, capped at one row.
  const topRated = (data?.providers ?? [])
    .filter((provider) => provider.rating !== null)
    .slice(0, 3);

  // Nothing honest to show: hide the section rather than imply scale.
  if (!isLoading && !error && topRated.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="explore-toprated-heading" className="mt-14">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-app-section" id="explore-toprated-heading">
          {t("seeker:explore.topRated.title")}
        </h2>
        <SeeAllLink to="/seeker/search?sort=rating">
          {t("seeker:explore.topRated.seeAll")}
        </SeeAllLink>
      </div>

      {isLoading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="status"
        >
          <span className="sr-only">{t("common:loading")}</span>
          {[0, 1, 2].map((item) => (
            <ProviderCardSkeleton key={item} />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          action={{ label: t("seeker:states.retry"), onClick: () => void refetch() }}
          dismissLabel={t("common:dismiss")}
          message={t("seeker:states.providersError")}
          onDismiss={() => void refetch()}
          title={t("seeker:states.providersErrorTitle")}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topRated.map((provider) => (
            <li key={provider.id}>
              <ProviderCard provider={provider} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Counts derived from the same discovery boundary the page lists, never typed
// in: providers and verified providers from an unfiltered search, plus the
// category and area lists. Hidden until every figure is available, so a
// partial or failed load never shows a misleading zero.
function ExploreStats() {
  const { t, i18n } = useTranslation("seeker");
  const { data: results } = useSearchQuery({});
  const { data: categories } = useCategoriesQuery();
  const { data: areas } = useServiceAreasQuery();

  if (!results || !categories || !areas || results.providers.length === 0) {
    return null;
  }

  const number = new Intl.NumberFormat(i18n.language);
  const stats = [
    { id: "providers", label: t("explore.stats.providers"), value: results.providers.length },
    {
      id: "verified",
      label: t("explore.stats.verified"),
      value: results.providers.filter((provider) => provider.verified).length,
    },
    { id: "categories", label: t("explore.stats.categories"), value: categories.length },
    { id: "areas", label: t("explore.stats.areas"), value: areas.length },
  ];

  return (
    <section aria-labelledby="explore-stats-heading" className="mt-10">
      <h2 className="sr-only" id="explore-stats-heading">
        {t("explore.stats.label")}
      </h2>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-border ring-1 ring-border lg:grid-cols-4">
        {stats.map((stat) => (
          <div className="flex flex-col-reverse gap-1 bg-card px-5 py-5 sm:px-6" key={stat.id}>
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="text-3xl font-semibold tracking-tight tabular-nums">
              {number.format(stat.value)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// The multi-service request is the product's main differentiator, so Explore
// explains it in place with a direct way in.
function MultiServiceRequestBand() {
  const { t } = useTranslation("seeker");

  return (
    <section
      aria-labelledby="explore-request-heading"
      className="mt-14 grid gap-8 rounded-3xl bg-muted/50 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12"
    >
      <div>
        <h2 className="text-app-section text-balance" id="explore-request-heading">
          {t("explore.request.title")}
        </h2>
        <p className="mt-3 max-w-md leading-7 text-muted-foreground">{t("explore.request.body")}</p>
        <LocalizedLink
          className={buttonVariants({ className: "mt-6", size: "lg" })}
          to="/seeker/requests/new"
        >
          {t("explore.request.cta")}
        </LocalizedLink>
      </div>
      <NumberedSteps
        steps={(["choose", "describe", "compare"] as const).map((id) => ({
          id,
          title: t(`explore.request.steps.${id}.title`),
          description: t(`explore.request.steps.${id}.body`),
        }))}
      />
    </section>
  );
}
