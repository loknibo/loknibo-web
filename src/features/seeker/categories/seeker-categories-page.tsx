import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Skeleton } from "@/components/ui/skeleton";

import { CategoryTile } from "../components/category-tile";
import { useCategoriesQuery } from "../hooks/use-seeker-discovery";

export function SeekerCategoriesPage() {
  const { t } = useTranslation(["seeker", "common"]);
  const { data: categories, error, isLoading, refetch } = useCategoriesQuery();

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-6 sm:py-10">
      <header className="mb-6 max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("seeker:meta.categories.title")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          {t("seeker:meta.categories.description")}
        </p>
      </header>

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
    </div>
  );
}
