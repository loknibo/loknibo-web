import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { SeeAllLink } from "@/components/common/see-all-link";
import { Skeleton } from "@/components/ui/skeleton";

import { useCategoriesQuery } from "../hooks/use-seeker-discovery";

import { CategoryTile } from "./category-tile";

export function CategoryGrid() {
  const { t } = useTranslation(["seeker", "common"]);
  const { data: categories, error, isLoading, refetch } = useCategoriesQuery();

  return (
    <section aria-labelledby="categories-heading" className="mt-10">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight" id="categories-heading">
          {t("seeker:categories.sectionTitle")}
        </h2>
        <SeeAllLink to="/seeker/categories">{t("seeker:categories.exploreAll")}</SeeAllLink>
      </div>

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
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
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
