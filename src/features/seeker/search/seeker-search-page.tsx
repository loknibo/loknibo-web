import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";

import { CategoryChips } from "../components/category-chips";
import { ProviderCard } from "../components/provider-card";
import { ProviderCardSkeleton } from "../components/provider-card-skeleton";
import { SeekerFilterBar } from "../components/seeker-filter-bar";
import { SeekerSearchField } from "../components/seeker-search-field";
import { useCategoriesQuery, useSearchQuery } from "../hooks/use-seeker-discovery";
import { type SeekerSearchParams, toSearchFilters } from "../search";

const routeApi = getRouteApi("/$locale/_authenticated/seeker/search");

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

  // Sort is excluded: it orders results rather than filtering them and resets
  // itself via the "Relevance" option, so "Clear filters" only affects facets.
  const hasFilters = Boolean(
    search.category?.length || search.rating || search.verified || search.area,
  );

  const clearFilters = () => {
    void navigate({ search: (prev) => ({ q: prev.q, sort: prev.sort }) });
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

      <div className="mt-4">
        <SeekerFilterBar
          categories={categories ?? []}
          hasFilters={hasFilters}
          onChange={update}
          onClear={clearFilters}
          search={search}
        />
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
