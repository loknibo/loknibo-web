import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { CheckmarkBadge01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { AreaBand } from "../components/area-band";
import { CategoryTile } from "../components/category-tile";
import { LocationSelector } from "../components/location-selector";
import { ProviderCard } from "../components/provider-card";
import { ProviderCardSkeleton } from "../components/provider-card-skeleton";
import { SeekerLink } from "../components/seeker-link";
import { SeekerSearchField } from "../components/seeker-search-field";
import { useCategoriesQuery, useSearchQuery } from "../hooks/use-seeker-discovery";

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
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-6 sm:py-10">
      <header>
        <div className="-ms-2 flex flex-wrap items-center gap-2">
          <LocationSelector />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("seeker:explore.title")}
        </h1>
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

      <AreaBand />

      <QuickFinds />

      <BrowseCategories />

      <TopRatedProviders />
    </div>
  );
}

function QuickFinds() {
  const { t } = useTranslation("seeker");

  return (
    <section aria-labelledby="explore-quickfinds-heading" className="mt-10">
      <h2 className="mb-4 text-lg font-semibold tracking-tight" id="explore-quickfinds-heading">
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

  return (
    <section aria-labelledby="explore-categories-heading" className="mt-10">
      <h2 className="mb-4 text-lg font-semibold tracking-tight" id="explore-categories-heading">
        {t("seeker:explore.categories.title")}
      </h2>

      {isLoading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          role="status"
        >
          <span className="sr-only">{t("common:loading")}</span>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
            <Skeleton className="h-24 rounded-2xl" key={item} />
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
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryTile category={category} />
            </li>
          ))}
        </ul>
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
    <section aria-labelledby="explore-toprated-heading" className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-semibold tracking-tight" id="explore-toprated-heading">
          {t("seeker:explore.topRated.title")}
        </h2>
        <SeekerLink
          className="text-sm font-medium text-brand-primary hover:underline"
          to="/seeker/search?sort=rating"
        >
          {t("seeker:explore.topRated.seeAll")}
        </SeekerLink>
      </div>

      {isLoading ? (
        <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status">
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
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
