import {
  ArrowDown01Icon,
  Cancel01Icon,
  CheckmarkBadge01Icon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";

import { type SeekerSearchParams, searchSortValues } from "../search";
import type { ServiceCategory } from "../types";

type SeekerFilterBarProps = {
  categories: ServiceCategory[];
  search: SeekerSearchParams;
  hasFilters: boolean;
  onChange: (patch: Partial<SeekerSearchParams>) => void;
  onClear: () => void;
};

const ALL_CATEGORIES = "__all__";
const ratingValues = ["0", "4", "4.5"] as const;

const triggerClassName =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-input bg-popover px-3 text-sm font-medium text-foreground outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-[popup-open]:bg-accent/50 sm:h-7 dark:bg-input/32 dark:hover:bg-input/64";

const triggerActiveClassName =
  "border-brand-primary bg-brand-soft/40 text-brand-primary hover:bg-brand-soft/60 data-[popup-open]:bg-brand-soft/60 dark:bg-brand-soft/40 dark:hover:bg-brand-soft/60";

function sortLabelKey(value: (typeof searchSortValues)[number]) {
  return `search.sort${value.charAt(0).toUpperCase()}${value.slice(1)}` as "search.sortRelevance";
}

export function SeekerFilterBar({
  categories,
  search,
  hasFilters,
  onChange,
  onClear,
}: SeekerFilterBarProps) {
  const { t } = useTranslation("seeker");

  const sort = search.sort ?? "relevance";
  const sortActive = Boolean(search.sort);

  const categoryActive = Boolean(search.category);
  const categoryName = search.category
    ? t(`categories.items.${search.category}`, { defaultValue: search.category })
    : t("search.allCategories");

  const ratingValue = search.rating ? String(search.rating) : "0";
  const ratingActive = Boolean(search.rating);
  const ratingLabel =
    ratingValue === "4"
      ? t("search.ratingFourPlus")
      : ratingValue === "4.5"
        ? t("search.ratingFourHalfPlus")
        : t("search.ratingAny");

  const verifiedActive = Boolean(search.verified);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Sort */}
      <DropdownMenu>
        <DropdownMenuTrigger className={cn(triggerClassName, sortActive && triggerActiveClassName)}>
          {`${t("search.sortLabel")}: ${t(sortLabelKey(sort))}`}
          <Icon aria-hidden="true" className="size-4 opacity-70" icon={ArrowDown01Icon} />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup
            onValueChange={(value) =>
              onChange({ sort: value === "relevance" ? undefined : (value as typeof sort) })
            }
            value={sort}
          >
            {searchSortValues.map((value) => (
              <DropdownMenuRadioItem key={value} value={value}>
                {t(sortLabelKey(value))}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Category */}
      {categories.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(triggerClassName, categoryActive && triggerActiveClassName)}
          >
            {`${t("search.categoryLabel")}: ${categoryName}`}
            <Icon aria-hidden="true" className="size-4 opacity-70" icon={ArrowDown01Icon} />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="max-h-72">
            <DropdownMenuRadioGroup
              onValueChange={(value) =>
                onChange({ category: value === ALL_CATEGORIES ? undefined : value })
              }
              value={search.category ?? ALL_CATEGORIES}
            >
              <DropdownMenuRadioItem value={ALL_CATEGORIES}>
                {t("search.allCategories")}
              </DropdownMenuRadioItem>
              {categories.map((category) => (
                <DropdownMenuRadioItem key={category.id} value={category.slug}>
                  {t(`categories.items.${category.slug}`, { defaultValue: category.slug })}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}

      {/* Rating */}
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(triggerClassName, ratingActive && triggerActiveClassName)}
        >
          {`${t("search.ratingLabel")}: ${ratingLabel}`}
          <Icon aria-hidden="true" className="size-4 opacity-70" icon={ArrowDown01Icon} />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup
            onValueChange={(value) =>
              onChange({ rating: value === "0" ? undefined : Number(value) })
            }
            value={ratingValue}
          >
            {ratingValues.map((value) => (
              <DropdownMenuRadioItem key={value} value={value}>
                {value === "4"
                  ? t("search.ratingFourPlus")
                  : value === "4.5"
                    ? t("search.ratingFourHalfPlus")
                    : t("search.ratingAny")}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Verified toggle */}
      <button
        aria-pressed={verifiedActive}
        className={cn(triggerClassName, verifiedActive && triggerActiveClassName)}
        onClick={() => onChange({ verified: verifiedActive ? undefined : true })}
        type="button"
      >
        <Icon aria-hidden="true" className="size-4 opacity-80" icon={CheckmarkBadge01Icon} />
        {t("search.verifiedOnly")}
      </button>

      {/* Area filter (set from Explore deep links) */}
      {search.area ? (
        <button
          aria-label={t("search.areaRemove", { area: search.area })}
          className={cn(triggerClassName, triggerActiveClassName)}
          onClick={() => onChange({ area: undefined })}
          type="button"
        >
          <Icon aria-hidden="true" className="size-4" icon={Location01Icon} />
          {search.area}
          <Icon aria-hidden="true" className="size-3.5 opacity-80" icon={Cancel01Icon} />
        </button>
      ) : null}

      {hasFilters ? (
        <Button className="ms-auto" onClick={onClear} size="sm" type="button" variant="ghost">
          {t("search.clear")}
        </Button>
      ) : null}
    </div>
  );
}
