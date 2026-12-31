import { useTranslation } from "react-i18next";

import { Photo } from "@/components/common/photo";
import { Icon } from "@/components/ui/icon";
import { categoryPhotos } from "@/lib/photography";

import type { ServiceCategory } from "../types";

import { iconForCategory } from "./category-icon";
import { SeekerLink } from "./seeker-link";

// A compact category entry point for the workspace: a photo thumbnail (or the
// category icon when no approved photo exists), the name, and its count.
export function CategoryTile({ category }: { category: ServiceCategory }) {
  const { t } = useTranslation("seeker");
  const photo = categoryPhotos[category.slug];

  return (
    <SeekerLink
      className="group flex h-full items-center gap-3 rounded-2xl bg-card p-2.5 pe-3 sm:gap-3.5 sm:pe-4 outline-none ring-1 ring-foreground/10 transition-[box-shadow] duration-200 hover:shadow-md hover:ring-brand-primary/40 focus-visible:ring-2 focus-visible:ring-ring"
      to={`/seeker/categories/${category.slug}`}
    >
      <span
        aria-hidden="true"
        className="photo-frame photo-zoom size-11 shrink-0 rounded-xl sm:size-14"
      >
        {photo ? (
          <Photo decorative name={photo} sizes="56px" />
        ) : (
          <span className="grid size-full place-items-center bg-brand-soft text-brand-primary">
            <Icon icon={iconForCategory(category.slug)} />
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium leading-snug sm:text-base">
          {t(`categories.items.${category.slug}`, { defaultValue: category.slug })}
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          {t("categories.serviceCount", { count: category.serviceCount })}
        </span>
      </span>
    </SeekerLink>
  );
}
