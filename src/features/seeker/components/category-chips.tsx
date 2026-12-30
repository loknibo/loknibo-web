import { cn } from "cn";
import { useTranslation } from "react-i18next";

import type { ServiceCategory } from "../types";

import { filterPill } from "./filter-pill";
import { SeekerLink } from "./seeker-link";

type CategoryChipsProps = {
  categories: ServiceCategory[];
  // A single selected slug, or a list of selected slugs for multi-select use.
  selected: string | readonly string[] | undefined;
  onSelect: (slug: string) => void;
  // When true, chips link to the category detail page instead of acting as a
  // filter toggle.
  asLinks?: boolean;
  // When true, chips wrap onto multiple rows (e.g. inside the filter drawer)
  // instead of scrolling horizontally.
  wrap?: boolean;
};

const chipClassName =
  "inline-flex shrink-0 items-center rounded-full border border-input px-3 py-1.5 text-sm font-medium outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring";

function isSelected(selected: string | readonly string[] | undefined, slug: string) {
  return Array.isArray(selected) ? selected.includes(slug) : selected === slug;
}

export function CategoryChips({
  categories,
  selected,
  onSelect,
  asLinks,
  wrap,
}: CategoryChipsProps) {
  const { t } = useTranslation("seeker");

  if (categories.length === 0) {
    return null;
  }

  return (
    <div className={cn("-mx-1 flex gap-2 px-1 py-1", wrap ? "flex-wrap" : "overflow-x-auto")}>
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

        const active = isSelected(selected, category.slug);

        return (
          <button
            aria-pressed={active}
            // In the filter drawer (wrap) chips share the filter bar's pill
            // styling so every control matches; the scrolling variant keeps its
            // own chip style.
            className={
              wrap
                ? filterPill(active)
                : cn(
                    chipClassName,
                    active && "border-brand-primary bg-brand-soft/40 text-brand-primary",
                  )
            }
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
