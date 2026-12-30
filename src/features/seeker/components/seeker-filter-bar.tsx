import { useState } from "react";

import {
  ArrowDown01Icon,
  CheckmarkBadge01Icon,
  FilterHorizontalIcon,
} from "@hugeicons/core-free-icons";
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
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { useScrollFade } from "@/hooks/use-scroll-fade";

import { useSearchQuery, useServiceAreasQuery } from "../hooks/use-seeker-discovery";
import { type SeekerSearchParams, searchSortValues, toSearchFilters } from "../search";
import type { ServiceCategory } from "../types";

import { CategoryChips } from "./category-chips";
import { filterChevronClassName, filterPill } from "./filter-pill";

type FilterChange = (patch: Partial<SeekerSearchParams>) => void;

type SeekerFilterBarProps = {
  categories: ServiceCategory[];
  search: SeekerSearchParams;
  hasFilters: boolean;
  onChange: FilterChange;
  onClear: () => void;
};

// Facets that live in the mobile drawer; sort is intentionally excluded because
// it orders results rather than filtering them.
type FilterDraft = Pick<SeekerSearchParams, "category" | "area" | "rating" | "verified">;

const AREA_ALL = "__all__";
const ratingValues = ["0", "4", "4.5"] as const;

function sortLabelKey(value: (typeof searchSortValues)[number]) {
  return `search.sort${value.charAt(0).toUpperCase()}${value.slice(1)}` as "search.sortRelevance";
}

function ratingLabelKey(value: (typeof ratingValues)[number]) {
  return value === "4"
    ? ("search.ratingFourPlus" as const)
    : value === "4.5"
      ? ("search.ratingFourHalfPlus" as const)
      : ("search.ratingAny" as const);
}

// Count of active facets (category counts once), used for the mobile badge.
function countActiveFacets(search: SeekerSearchParams) {
  return (
    (search.category?.length ? 1 : 0) +
    (search.area ? 1 : 0) +
    (search.rating ? 1 : 0) +
    (search.verified ? 1 : 0)
  );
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

  // Keep the current area selectable even if it is not in the derived list
  // (e.g. a hand-edited or legacy shared URL), so the control never loses it.
  const areaOptions = (() => {
    const labels = areas?.map((area) => area.label) ?? [];
    if (search.area && !labels.includes(search.area)) {
      return [search.area, ...labels];
    }
    return labels;
  })();

  const activeFacets = countActiveFacets(search);

  return (
    <div className="@container">
      {/* Mobile: a single Filters trigger (opens the drawer) + Sort. */}
      <div className="flex items-center gap-2 @2xl:hidden">
        <FilterDrawer
          areaOptions={areaOptions}
          categories={categories}
          onChange={onChange}
          search={search}
        />
        {hasFilters ? <ClearButton onClear={onClear} /> : null}
        <div className="ms-auto">
          <SortMenu onChange={onChange} search={search} />
        </div>
      </div>

      {/* Desktop: the full inline pill toolbar. */}
      <div className="hidden flex-wrap items-center gap-2 @2xl:flex">
        {categories.length > 0 ? (
          <CategoryCombobox categories={categories} onChange={onChange} search={search} />
        ) : null}
        {areaOptions.length > 0 ? (
          <AreaCombobox areaOptions={areaOptions} onChange={onChange} search={search} />
        ) : null}
        <RatingMenu onChange={onChange} search={search} />
        <VerifiedToggle onChange={onChange} search={search} />
        {hasFilters ? <ClearButton onClear={onClear} /> : null}
        <div className="ms-auto">
          <SortMenu onChange={onChange} search={search} />
        </div>
      </div>

      {/* Screen-reader summary of how many filters are active (mobile badge is
          aria-hidden). */}
      {activeFacets > 0 ? (
        <span aria-live="polite" className="sr-only">
          {t("search.activeFilters", { count: activeFacets })}
        </span>
      ) : null}
    </div>
  );
}

function ClearButton({ onClear }: { onClear: () => void }) {
  const { t } = useTranslation("seeker");
  return (
    <Button
      className="text-muted-foreground hover:text-foreground"
      onClick={onClear}
      size="sm"
      type="button"
      variant="ghost"
    >
      {t("search.clear")}
    </Button>
  );
}

function SortMenu({ search, onChange }: { search: SeekerSearchParams; onChange: FilterChange }) {
  const { t } = useTranslation("seeker");
  const sort = search.sort ?? "relevance";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={filterPill(Boolean(search.sort))}>
        <span className="min-w-0 truncate">{`${t("search.sortLabel")}: ${t(sortLabelKey(sort))}`}</span>
        <Icon aria-hidden="true" className={filterChevronClassName} icon={ArrowDown01Icon} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-56">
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
  );
}

function RatingMenu({ search, onChange }: { search: SeekerSearchParams; onChange: FilterChange }) {
  const { t } = useTranslation("seeker");
  const ratingValue = search.rating ? String(search.rating) : "0";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={filterPill(Boolean(search.rating))}>
        <span className="min-w-0 truncate">
          {`${t("search.ratingLabel")}: ${t(ratingLabelKey(ratingValue as (typeof ratingValues)[number]))}`}
        </span>
        <Icon aria-hidden="true" className={filterChevronClassName} icon={ArrowDown01Icon} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-56">
        <DropdownMenuRadioGroup
          onValueChange={(value) => onChange({ rating: value === "0" ? undefined : Number(value) })}
          value={ratingValue}
        >
          {ratingValues.map((value) => (
            <DropdownMenuRadioItem key={value} value={value}>
              {t(ratingLabelKey(value))}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function VerifiedToggle({
  search,
  onChange,
}: {
  search: SeekerSearchParams;
  onChange: FilterChange;
}) {
  const { t } = useTranslation("seeker");
  const active = Boolean(search.verified);

  return (
    <button
      aria-pressed={active}
      className={filterPill(active)}
      onClick={() => onChange({ verified: active ? undefined : true })}
      type="button"
    >
      <Icon aria-hidden="true" className="size-4 opacity-80" icon={CheckmarkBadge01Icon} />
      {t("search.verifiedOnly")}
    </button>
  );
}

function CategoryCombobox({
  categories,
  search,
  onChange,
}: {
  categories: ServiceCategory[];
  search: SeekerSearchParams;
  onChange: FilterChange;
}) {
  const { t } = useTranslation("seeker");
  const list = useScrollFade();
  const categoryName = (slug: string) => t(`categories.items.${slug}`, { defaultValue: slug });

  const selected = search.category ?? [];
  const slugs = categories.map((category) => category.slug);

  return (
    <Combobox
      items={slugs}
      itemToStringLabel={categoryName}
      multiple
      onValueChange={(value) =>
        onChange({ category: value.length > 0 ? [...value].sort() : undefined })
      }
      value={selected}
    >
      <ComboboxTrigger
        aria-label={t("search.categoryLabel")}
        className={filterPill(selected.length > 0)}
      >
        <ComboboxValue>
          {(value: string[]) => (
            <span className="min-w-0 truncate">
              {value.length === 0
                ? t("search.categoryLabel")
                : value.length === 1
                  ? `${t("search.categoryLabel")}: ${categoryName(value[0] ?? "")}`
                  : `${t("search.categoryLabel")}: ${value.length}`}
            </span>
          )}
        </ComboboxValue>
        <Icon aria-hidden="true" className={filterChevronClassName} icon={ArrowDown01Icon} />
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput placeholder={t("search.categoryPlaceholder")} />
        <ComboboxEmpty>{t("search.categoryEmpty")}</ComboboxEmpty>
        <ComboboxList className="scroll-fade" onScroll={list.onScroll} ref={list.ref}>
          {(slug: string) => (
            <ComboboxItem key={slug} value={slug}>
              {categoryName(slug)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function AreaCombobox({
  areaOptions,
  search,
  onChange,
}: {
  areaOptions: string[];
  search: SeekerSearchParams;
  onChange: FilterChange;
}) {
  const { t } = useTranslation("seeker");
  const list = useScrollFade();
  const items = [AREA_ALL, ...areaOptions];
  const areaLabel = (value: string) => (value === AREA_ALL ? t("search.areaAll") : value);

  return (
    <Combobox
      items={items}
      itemToStringLabel={areaLabel}
      onValueChange={(value: string | null) =>
        onChange({ area: value && value !== AREA_ALL ? value : undefined })
      }
      value={search.area ?? AREA_ALL}
    >
      <ComboboxTrigger
        aria-label={t("search.areaLabel")}
        className={filterPill(Boolean(search.area))}
      >
        <ComboboxValue>
          {(value: string | null) => (
            <span className="min-w-0 truncate">
              {value && value !== AREA_ALL
                ? `${t("search.areaLabel")}: ${value}`
                : t("search.areaLabel")}
            </span>
          )}
        </ComboboxValue>
        <Icon aria-hidden="true" className={filterChevronClassName} icon={ArrowDown01Icon} />
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput placeholder={t("search.areaPlaceholder")} />
        <ComboboxEmpty>{t("search.areaEmpty")}</ComboboxEmpty>
        <ComboboxList className="scroll-fade" onScroll={list.onScroll} ref={list.ref}>
          {(value: string) => (
            <ComboboxItem key={value} value={value}>
              {areaLabel(value)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function FilterDrawer({
  categories,
  areaOptions,
  search,
  onChange,
}: {
  categories: ServiceCategory[];
  areaOptions: string[];
  search: SeekerSearchParams;
  onChange: FilterChange;
}) {
  const { t } = useTranslation("seeker");
  const areaList = useScrollFade();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FilterDraft>(() => pickDraft(search));

  const activeFacets = countActiveFacets(search);

  // Preview the result count for the staged (unapplied) draft while the drawer
  // is open, so the apply button can show how many providers will match.
  const previewFilters = toSearchFilters({ ...search, ...draft });
  const preview = useSearchQuery(previewFilters, { enabled: open });
  const countPending = preview.isFetching || preview.isPlaceholderData;
  const countKnown = !countPending && !preview.isError && preview.data !== undefined;
  const count = preview.data?.providers.length ?? 0;

  const areaLabel = (value: string) => (value === AREA_ALL ? t("search.areaAll") : value);
  const areaItems = [AREA_ALL, ...areaOptions];
  const draftRating = draft.rating ? String(draft.rating) : "0";
  const draftHasFilters = Boolean(
    draft.category?.length || draft.area || draft.rating || draft.verified,
  );

  const handleOpenChange = (next: boolean) => {
    // Re-sync the draft from the applied filters each time the drawer opens, so
    // dismissing it (swipe/overlay) discards any unapplied changes.
    if (next) {
      setDraft(pickDraft(search));
    }
    setOpen(next);
  };

  const toggleCategory = (slug: string) => {
    setDraft((current) => {
      const next = (current.category ?? []).includes(slug)
        ? (current.category ?? []).filter((value) => value !== slug)
        : [...(current.category ?? []), slug];
      return { ...current, category: next.length > 0 ? [...next].sort() : undefined };
    });
  };

  const apply = () => {
    onChange(draft);
    setOpen(false);
  };

  const resetDraft = () =>
    setDraft({ category: undefined, area: undefined, rating: undefined, verified: undefined });

  return (
    <Drawer onOpenChange={handleOpenChange} open={open} showSwipeHandle>
      <DrawerTrigger
        render={
          <button className={filterPill(activeFacets > 0)} type="button">
            <Icon aria-hidden="true" className="size-4 opacity-80" icon={FilterHorizontalIcon} />
            {t("search.filtersLabel")}
            {activeFacets > 0 ? (
              <span
                aria-hidden="true"
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 font-semibold text-primary-foreground text-xs tabular-nums"
              >
                {activeFacets}
              </span>
            ) : null}
          </button>
        }
      />
      <DrawerContent>
        <DrawerHeader className="flex-row items-center justify-between pb-2 group-data-[swipe-axis=y]/drawer-popup:text-start">
          <DrawerTitle>{t("search.filtersLabel")}</DrawerTitle>
          <Button
            disabled={!draftHasFilters}
            onClick={resetDraft}
            size="sm"
            type="button"
            variant="ghost"
          >
            {t("search.clear")}
          </Button>
        </DrawerHeader>

        <div className="min-h-0 flex-1 divide-y divide-border/70 overflow-y-auto overscroll-contain px-4">
          {categories.length > 0 ? (
            <section aria-labelledby="filter-category" className="space-y-3 py-4">
              <h3 className="font-medium text-sm" id="filter-category">
                {t("search.categoryLabel")}
              </h3>
              <CategoryChips
                categories={categories}
                onSelect={toggleCategory}
                selected={draft.category ?? []}
                wrap
              />
            </section>
          ) : null}

          {areaOptions.length > 0 ? (
            <section aria-labelledby="filter-area" className="space-y-3 py-4">
              <h3 className="font-medium text-sm" id="filter-area">
                {t("search.areaLabel")}
              </h3>
              <Combobox
                inline
                items={areaItems}
                itemToStringLabel={areaLabel}
                onValueChange={(value: string | null) =>
                  setDraft((current) => ({
                    ...current,
                    area: value && value !== AREA_ALL ? value : undefined,
                  }))
                }
                open
                value={draft.area ?? AREA_ALL}
              >
                <div className="rounded-2xl border border-input bg-popover p-1">
                  <ComboboxInput placeholder={t("search.areaPlaceholder")} />
                  <ComboboxEmpty>{t("search.areaEmpty")}</ComboboxEmpty>
                  <ComboboxList
                    className="scroll-fade max-h-56"
                    onScroll={areaList.onScroll}
                    ref={areaList.ref}
                  >
                    {(value: string) => (
                      <ComboboxItem key={value} value={value}>
                        {areaLabel(value)}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </div>
              </Combobox>
            </section>
          ) : null}

          <section aria-labelledby="filter-rating" className="space-y-3 py-4">
            <h3 className="font-medium text-sm" id="filter-rating">
              {t("search.ratingLabel")}
            </h3>
            <SegmentedControl className="w-full">
              {ratingValues.map((value) => {
                const active = draftRating === value;
                return (
                  <SegmentedControlItem
                    aria-pressed={active}
                    className="flex-1"
                    data-pressed={active ? "" : undefined}
                    key={value}
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        rating: value === "0" ? undefined : Number(value),
                      }))
                    }
                  >
                    {t(ratingLabelKey(value))}
                  </SegmentedControlItem>
                );
              })}
            </SegmentedControl>
          </section>

          <section aria-labelledby="filter-verified" className="space-y-3 py-4">
            <h3 className="font-medium text-sm" id="filter-verified">
              {t("search.verifiedOnly")}
            </h3>
            <button
              aria-pressed={Boolean(draft.verified)}
              className={filterPill(Boolean(draft.verified))}
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  verified: current.verified ? undefined : true,
                }))
              }
              type="button"
            >
              <Icon aria-hidden="true" className="size-4 opacity-80" icon={CheckmarkBadge01Icon} />
              {t("search.verifiedOnly")}
            </button>
          </section>
        </div>

        <DrawerFooter className="border-border/70 border-t pt-3 pb-[max(--spacing(4),env(safe-area-inset-bottom))]">
          <Button className="w-full" onClick={apply} size="lg" type="button">
            {countKnown ? t("search.showResults", { count }) : t("search.showResultsFallback")}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function pickDraft(search: SeekerSearchParams): FilterDraft {
  return {
    category: search.category,
    area: search.area,
    rating: search.rating,
    verified: search.verified,
  };
}
