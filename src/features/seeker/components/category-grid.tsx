import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";

import { useCategoriesQuery } from "../hooks/use-seeker-discovery";

import { iconForCategory } from "./category-icon";
import { SeekerLink } from "./seeker-link";

export function CategoryGrid() {
  const { t } = useTranslation(["seeker", "common"]);
  const { data: categories, error, isLoading, refetch } = useCategoriesQuery();

  return (
    <section aria-labelledby="categories-heading" className="mt-10">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight" id="categories-heading">
          {t("seeker:categories.sectionTitle")}
        </h2>
        <LocalizedLink
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:underline"
          to="/seeker/categories"
        >
          {t("seeker:categories.exploreAll")}
          <Icon aria-hidden="true" className="size-4" icon={ArrowRight01Icon} />
        </LocalizedLink>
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
              <SeekerLink
                className="flex h-full flex-col gap-2 rounded-2xl border border-border bg-card p-4 outline-none transition-colors hover:border-brand-primary/50 hover:bg-brand-soft/20 focus-visible:border-brand-primary focus-visible:ring-2 focus-visible:ring-ring"
                to={`/seeker/categories/${category.slug}`}
              >
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-xl bg-brand-soft/50 text-brand-primary"
                >
                  <Icon icon={iconForCategory(category.slug)} />
                </span>
                <span className="font-medium">
                  {t(`seeker:categories.items.${category.slug}`, { defaultValue: category.slug })}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t("seeker:categories.serviceCount", { count: category.serviceCount })}
                </span>
              </SeekerLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
