import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Photo } from "@/components/common/photo";
import { Icon } from "@/components/ui/icon";
import { categoryPhotos } from "@/lib/photography";

import type { ServiceCatalogEntry, ServiceCategory } from "../types";

import { iconForCategory } from "./category-icon";
import { SeekerLink } from "./seeker-link";

// A full category card for browsing: a fixed-ratio photo (or the category icon
// when no approved photo exists), the name and count, and the catalog services
// it contains, so a seeker can tell what a category covers before opening it.
export function CategoryCard({
  category,
  services,
}: {
  category: ServiceCategory;
  services: ServiceCatalogEntry[];
}) {
  const { t } = useTranslation("seeker");
  const photo = categoryPhotos[category.slug];
  const serviceNames = services.slice(0, 3).map((service) =>
    t(`services.items.${service.slug}` as "services.items.wiring", {
      defaultValue: service.slug,
    }),
  );

  return (
    <SeekerLink
      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card outline-none ring-1 ring-foreground/10 transition-[box-shadow] duration-200 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring"
      to={`/seeker/categories/${category.slug}`}
    >
      <span aria-hidden="true" className="photo-frame photo-zoom block aspect-[16/10]">
        {photo ? (
          <Photo
            decorative
            name={photo}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          />
        ) : (
          <span className="grid size-full place-items-center bg-brand-soft text-brand-primary">
            <Icon className="size-10" icon={iconForCategory(category.slug)} />
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col p-5">
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="text-card-title block">
              {t(`categories.items.${category.slug}`, { defaultValue: category.slug })}
            </span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {t("categories.serviceCount", { count: category.serviceCount })}
            </span>
          </span>
          <Icon
            aria-hidden="true"
            className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180"
            icon={ArrowRight01Icon}
          />
        </span>
        {serviceNames.length > 0 ? (
          <span className="mt-4 flex flex-wrap gap-1.5">
            {serviceNames.map((name) => (
              <span
                className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground/80"
                key={name}
              >
                {name}
              </span>
            ))}
          </span>
        ) : null}
      </span>
    </SeekerLink>
  );
}
