import { ArrowDown01Icon, CheckmarkBadge01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useScrollFade } from "@/hooks/use-scroll-fade";

import { useServiceAreasQuery } from "../hooks/use-seeker-discovery";
import { type SeekerSearchParams, searchSortValues } from "../search";
import type { ServiceCategory } from "../types";

type SeekerFilterBarProps = {
  categories: ServiceCategory[];
  search: SeekerSearchParams;
  hasFilters: boolean;
  onChange: (patch: Partial<SeekerSearchParams>) => void;
  onClear: () => void;
};

const AREA_ALL = "__all__";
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
  const { data: areas } = useServiceAreasQuery();
  const categoryList = useScrollFade();

  const categoryName = (slug: string) => t(`categories.items.${slug}`, { defaultValue: slug });

  const sort = search.sort ?? "relevance";
  const sortActive = Boolean(search.sort);

  const selectedCategories = search.category ?? [];
  const categoryActive = selectedCategories.length > 0;
  const categorySlugs = categories.map((category) => category.slug);

  const ratingValue = search.rating ? String(search.rating) : "0";
  const ratingActive = Boolean(search.rating);
  const ratingLabel =
    ratingValue === "4"
      ? t("search.ratingFourPlus")
      : ratingValue === "4.5"
        ? t("search.ratingFourHalfPlus")
        : t("search.ratingAny");

  const verifiedActive = Boolean(search.verified);

  // Keep the current area selectable even if it is not in the derived list
  // (e.g. a hand-edited or legacy shared URL), so the control never loses it.
  const areaOptions = (() => {
    const labels = areas?.map((area) => area.label) ?? [];
    if (search.area && !labels.includes(search.area)) {
      return [search.area, ...labels];
    }
    return labels;
  })();
  const areaActive = Boolean(search.area);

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

      {/* Category — searchable multi-select */}
      {categories.length > 0 ? (
        <Combobox
          items={categorySlugs}
          itemToStringLabel={categoryName}
          multiple
          onValueChange={(value) =>
            onChange({ category: value.length > 0 ? [...value].sort() : undefined })
          }
          value={selectedCategories}
        >
          <ComboboxTrigger
            aria-label={t("search.categoryLabel")}
            className={cn(triggerClassName, categoryActive && triggerActiveClassName)}
          >
            <ComboboxValue>
              {(value: string[]) =>
                value.length === 0
                  ? t("search.categoryLabel")
                  : value.length === 1
                    ? `${t("search.categoryLabel")}: ${categoryName(value[0] ?? "")}`
                    : `${t("search.categoryLabel")}: ${value.length}`
              }
            </ComboboxValue>
            <Icon aria-hidden="true" className="size-4 opacity-70" icon={ArrowDown01Icon} />
          </ComboboxTrigger>
          <ComboboxContent>
            <ComboboxInput placeholder={t("search.categoryPlaceholder")} />
            <ComboboxEmpty>{t("search.categoryEmpty")}</ComboboxEmpty>
            <ComboboxList
              className="scroll-fade"
              onScroll={categoryList.onScroll}
              ref={categoryList.ref}
            >
              {(slug: string) => (
                <ComboboxItem key={slug} value={slug}>
                  {categoryName(slug)}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      ) : null}

      {/* Area — single select */}
      {areaOptions.length > 0 ? (
        <Select
          onValueChange={(value) =>
            onChange({ area: value && value !== AREA_ALL ? value : undefined })
          }
          value={search.area ?? AREA_ALL}
        >
          <SelectTrigger
            aria-label={t("search.areaLabel")}
            className={cn(triggerClassName, areaActive && triggerActiveClassName)}
            size="sm"
          >
            <SelectValue>
              {(value: string | null) =>
                value && value !== AREA_ALL ? value : t("search.areaLabel")
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={AREA_ALL}>{t("search.areaAll")}</SelectItem>
            {areaOptions.map((label) => (
              <SelectItem key={label} value={label}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

      {hasFilters ? (
        <Button className="ms-auto" onClick={onClear} size="sm" type="button" variant="ghost">
          {t("search.clear")}
        </Button>
      ) : null}
    </div>
  );
}
