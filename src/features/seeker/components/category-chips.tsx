import { cn } from "cn";
import { useTranslation } from "react-i18next";

import type { ServiceCategory } from "../types";

import { SeekerLink } from "./seeker-link";

type CategoryChipsProps = {
  categories: ServiceCategory[];
  selected: string | undefined;
  onSelect: (slug: string) => void;
  // When true, chips link to the category detail page instead of acting as a
  // filter toggle.
  asLinks?: boolean;
};

const chipClassName =
  "inline-flex shrink-0 items-center rounded-full border border-input px-3 py-1.5 text-sm font-medium outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring";

export function CategoryChips({ categories, selected, onSelect, asLinks }: CategoryChipsProps) {
  const { t } = useTranslation("seeker");

  if (categories.length === 0) {
    return null;
  }

  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1">
      {categories.map((category) => {
        const name = t(`categories.items.${category.slug}`, { defaultValue: category.slug });

        if (asLinks) {
          return (
            <SeekerLink
              className={chipClassName}
              key={category.id}
              to={`/seeker/categories/${category.slug}`}
            >
              {name}
            </SeekerLink>
          );
        }

        const active = selected === category.slug;

        return (
          <button
            aria-pressed={active}
            className={cn(
              chipClassName,
              active && "border-brand-primary bg-brand-soft/40 text-brand-primary",
            )}
            key={category.id}
            onClick={() => onSelect(category.slug)}
            type="button"
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
