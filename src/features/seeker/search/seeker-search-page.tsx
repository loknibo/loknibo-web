import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Cancel01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

import { CategoryChips } from "../components/category-chips";
import { ProviderCard } from "../components/provider-card";
import { ProviderCardSkeleton } from "../components/provider-card-skeleton";
import { SeekerSearchField } from "../components/seeker-search-field";
import { useCategoriesQuery, useSearchQuery } from "../hooks/use-seeker-discovery";
import { type SeekerSearchParams, searchSortValues, toSearchFilters } from "../search";
import type { SearchSort } from "../types";

const routeApi = getRouteApi("/$locale/_authenticated/seeker/search");

function Pill({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Button
      aria-pressed={active}
      className={cn(active && "border-brand-primary bg-brand-soft/40 text-brand-primary")}
      onClick={onClick}
      size="sm"
      type="button"
      variant="outline"
    >
      {children}
    </Button>
  );
}

export function SeekerSearchPage() {
  const { t } = useTranslation(["seeker", "common"]);
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const { data: categories } = useCategoriesQuery();

  const [queryInput, setQueryInput] = useState(search.q ?? "");
  // Keep the field in step when the URL query changes from elsewhere
  // (back/forward, a category link, a fresh search from the home page).
  useEffect(() => {
    setQueryInput(search.q ?? "");
  }, [search.q]);

  const filters = toSearchFilters(search);
  const { data, error, isLoading, refetch } = useSearchQuery(filters);

  const update = (patch: Partial<SeekerSearchParams>) => {
    void navigate({ search: (prev) => ({ ...prev, ...patch }) });
  };

  const submitQuery = () => {
    const trimmed = queryInput.trim();
    update({ q: trimmed || undefined });
  };

  const sort: SearchSort = search.sort ?? "relevance";
  const activeRating = search.rating ?? 0;
  const hasFilters = Boolean(
    search.category || search.rating || search.verified || search.sort || search.area,
  );

  const clearFilters = () => {
    void navigate({ search: (prev) => ({ q: prev.q }) });
  };

  const providers = data?.providers ?? [];
  const matchedCategories = data?.categories ?? [];

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-6 sm:px-6 sm:py-8">
      <SeekerSearchField onChange={setQueryInput} onSubmit={submitQuery} value={queryInput} />

      <h1 className="mt-6 text-xl font-semibold tracking-tight">
        {search.q
          ? t("seeker:search.resultsFor", { query: search.q })
          : t("seeker:search.allResults")}
      </h1>

      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">
            {t("seeker:search.sortLabel")}
          </span>
          <SegmentedControl size="sm">
            {searchSortValues.map((value) => (
              <SegmentedControlItem
                aria-current={sort === value ? "page" : undefined}
                key={value}
                onClick={() => update({ sort: value === "relevance" ? undefined : value })}
              >
                {t(
                  `seeker:search.sort${value.charAt(0).toUpperCase()}${value.slice(1)}` as "seeker:search.sortRelevance",
                )}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>

        <CategoryChips
          categories={categories ?? []}
          onSelect={(slug) => update({ category: slug === search.category ? undefined : slug })}
          selected={search.category}
        />

        {search.area ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              {t("seeker:search.areaLabel")}
            </span>
            <button
              aria-label={t("seeker:search.areaRemove", { area: search.area })}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-primary bg-brand-soft/40 px-3 py-1.5 text-sm font-medium text-brand-primary outline-none transition-colors hover:bg-brand-soft/60 focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => update({ area: undefined })}
              type="button"
            >
              <Icon aria-hidden="true" className="size-4" icon={Location01Icon} />
              {search.area}
              <Icon aria-hidden="true" className="size-3.5" icon={Cancel01Icon} />
            </button>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">
            {t("seeker:search.ratingLabel")}
          </span>
          <Pill active={activeRating === 0} onClick={() => update({ rating: undefined })}>
            {t("seeker:search.ratingAny")}
          </Pill>
          <Pill active={activeRating === 4} onClick={() => update({ rating: 4 })}>
            {t("seeker:search.ratingFourPlus")}
          </Pill>
          <Pill active={activeRating === 4.5} onClick={() => update({ rating: 4.5 })}>
            {t("seeker:search.ratingFourHalfPlus")}
          </Pill>
          <Pill
            active={Boolean(search.verified)}
            onClick={() => update({ verified: search.verified ? undefined : true })}
          >
            {t("seeker:search.verifiedOnly")}
          </Pill>
          {hasFilters ? (
            <Button onClick={clearFilters} size="sm" type="button" variant="ghost">
              {t("seeker:search.clear")}
            </Button>
          ) : null}
        </div>
      </div>

      {matchedCategories.length > 0 ? (
        <section aria-labelledby="matched-categories" className="mt-6">
          <h2 className="mb-2 text-sm font-medium text-muted-foreground" id="matched-categories">
            {t("seeker:search.categoryMatches")}
          </h2>
          <CategoryChips
            asLinks
            categories={matchedCategories}
            onSelect={() => undefined}
            selected={undefined}
          />
        </section>
      ) : null}

      <div className="mt-6">
        {isLoading ? (
          <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status">
            <span className="sr-only">{t("common:loading")}</span>
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <ProviderCardSkeleton key={item} />
            ))}
          </div>
        ) : error ? (
          <ErrorState
            action={{ label: t("seeker:states.retry"), onClick: () => void refetch() }}
            dismissLabel={t("common:dismiss")}
            message={t("seeker:search.error")}
            onDismiss={() => void refetch()}
            title={t("seeker:search.errorTitle")}
          />
        ) : providers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-4 py-12 text-center">
            <p className="font-medium">{t("seeker:search.empty")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("seeker:search.emptyHint")}</p>
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted-foreground">
              {t("seeker:search.resultCount", { count: providers.length })}
            </p>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {providers.map((provider) => (
                <li key={provider.id}>
                  <ProviderCard provider={provider} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
