import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";

import type { ServiceCategory } from "../types";

import { iconForCategory } from "./category-icon";
import { SeekerLink } from "./seeker-link";

export function CategoryTile({ category }: { category: ServiceCategory }) {
  const { t } = useTranslation("seeker");

  return (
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
        {t(`categories.items.${category.slug}`, { defaultValue: category.slug })}
      </span>
      <span className="text-xs text-muted-foreground">
        {t("categories.serviceCount", { count: category.serviceCount })}
      </span>
    </SeekerLink>
  );
}
