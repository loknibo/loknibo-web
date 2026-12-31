import { getRouteApi } from "@tanstack/react-router";

import { UserRemove02FreeIcons } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { Photo } from "@/components/common/photo";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "@/components/ui/empty";
import { Icon } from "@/components/ui/icon";
import { categoryPhotos } from "@/lib/photography";

import { CategoryChips } from "../components/category-chips";
import { ProviderCard } from "../components/provider-card";
import { ProviderCardSkeleton } from "../components/provider-card-skeleton";
import { ProviderCover } from "../components/provider-cover";
import { SeekerLink } from "../components/seeker-link";
import {
  useCatalogServicesQuery,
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
  const { data: catalog } = useCatalogServicesQuery();
  const services = (catalog ?? []).filter((service) => service.categorySlug === slug);
  const photo = categoryPhotos[slug];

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
    <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
      <header className="overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/10 sm:grid sm:grid-cols-[minmax(0,1fr)_16rem] lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="rise-in p-6 sm:p-10">
          <h1 className="text-app-title sm:text-[2.75rem]">{categoryName}</h1>
          <p className="text-lead mt-3 max-w-xl text-muted-foreground">
            {t("seeker:meta.category.description", { category: categoryName })}
          </p>
          <LocalizedLink
            className={buttonVariants({ className: "mt-7", size: "lg" })}
            to={`/seeker/requests/new?category=${slug}`}
          >
            {t("seeker:category.requestCta")}
          </LocalizedLink>
        </div>
        {photo ? (
          <div className="relative hidden sm:block">
            <div className="photo-frame photo-reveal absolute inset-0">
              <Photo decorative name={photo} priority sizes="(min-width: 1024px) 384px, 256px" />
            </div>
          </div>
        ) : (
          <ProviderCover
            categorySlug={slug}
            className="hidden sm:block"
            iconClassName="-end-6 -bottom-10 size-56"
          />
        )}
      </header>

      {services.length > 0 ? (
        <section aria-labelledby="category-services" className="mt-12">
          <h2 className="text-app-section mb-5" id="category-services">
            {t("seeker:category.servicesTitle")}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {services.map((service) => {
              const name = t(`seeker:services.items.${service.slug}`, {
                defaultValue: service.slug,
              });
              return (
                <li key={service.id}>
                  <SeekerLink
                    className="inline-flex min-h-10 items-center rounded-full bg-card px-4 text-sm font-medium outline-none ring-1 ring-foreground/10 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                    to={`/seeker/search?q=${encodeURIComponent(name)}`}
                  >
                    {name}
                  </SeekerLink>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="mt-12">
          <h2 className="mb-3 text-sm font-medium text-muted-foreground" id="related-heading">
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

      <section aria-labelledby="category-providers" className="mt-12">
        <h2 className="text-app-section mb-5" id="category-providers">
          {t("seeker:category.providersTitle", { category: categoryName })}
        </h2>

        {providersLoading ? (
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
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
