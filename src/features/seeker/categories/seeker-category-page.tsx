import { getRouteApi } from "@tanstack/react-router";

import { UserRemove02FreeIcons } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "@/components/ui/empty";
import { Icon } from "@/components/ui/icon";

import { CategoryChips } from "../components/category-chips";
import { ProviderCard } from "../components/provider-card";
import { ProviderCardSkeleton } from "../components/provider-card-skeleton";
import {
  useCategoriesQuery,
  useCategoryQuery,
  useSearchQuery,
} from "../hooks/use-seeker-discovery";

const routeApi = getRouteApi("/$locale/_authenticated/seeker/categories/$slug");

export function SeekerCategoryPage() {
  const { t } = useTranslation(["seeker", "common"]);
  const { slug } = routeApi.useParams();
  const { data: category, isLoading: categoryLoading } = useCategoryQuery(slug);
  const {
    data: results,
    error,
    isLoading: providersLoading,
    refetch,
  } = useSearchQuery({ category: [slug] });
  const { data: allCategories } = useCategoriesQuery();

  const categoryName = t(`seeker:categories.items.${slug}`, { defaultValue: slug });
  const providers = results?.providers ?? [];
  const related = (allCategories ?? []).filter((item) => item.slug !== slug);

  if (!categoryLoading && !category) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("seeker:category.notFoundTitle")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("seeker:category.notFound")}</p>
        <LocalizedLink
          className={buttonVariants({ className: "mt-6", size: "lg", variant: "outline" })}
          to="/seeker/categories"
        >
          {t("seeker:category.browseAll")}
        </LocalizedLink>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-6 sm:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{categoryName}</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            {t("seeker:meta.category.description", { category: categoryName })}
          </p>
        </div>
        <LocalizedLink
          className={buttonVariants({ className: "shrink-0", size: "lg" })}
          to={`/seeker/requests/new?category=${slug}`}
        >
          {t("seeker:category.requestCta")}
        </LocalizedLink>
      </header>

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="mt-6">
          <h2 className="mb-2 text-sm font-medium text-muted-foreground" id="related-heading">
            {t("seeker:category.related")}
          </h2>
          <CategoryChips
            asLinks
            categories={related}
            onSelect={() => undefined}
            selected={undefined}
          />
        </section>
      ) : null}

      <section aria-labelledby="category-providers" className="mt-8">
        <h2 className="mb-4 text-lg font-semibold tracking-tight" id="category-providers">
          {t("seeker:category.providersTitle", { category: categoryName })}
        </h2>

        {providersLoading ? (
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
        ) : providers.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon icon={UserRemove02FreeIcons} />
              </EmptyMedia>
              <EmptyDescription>{t("seeker:states.providersEmpty")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {providers.map((provider) => (
              <li key={provider.id}>
                <ProviderCard provider={provider} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
