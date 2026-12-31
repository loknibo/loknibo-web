import { useId, useState } from "react";

import {
  ArrowDown01Icon,
  CheckmarkBadge01Icon,
  FilterHorizontalIcon,
} from "@hugeicons/core-free-icons";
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
import { FieldLabel } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useScrollFade } from "@/hooks/use-scroll-fade";

import { useSearchQuery, useServiceAreasQuery } from "../hooks/use-seeker-discovery";
import { type SeekerSearchParams, searchSortValues, toSearchFilters } from "../search";
import type { ServiceCategory } from "../types";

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

// Full-width trigger for the drawer's Category and Area dropdowns, styled like a
// form field (not the compact toolbar pill). `group/pill` lets the shared
// chevron rotate when the popup is open.
const drawerFieldTrigger =
  "group/pill flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-input bg-popover px-3.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:border-ring dark:bg-input/32 dark:hover:bg-input/64";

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

  return (
    <div className="@container">
      {/* Mobile: a single Filters trigger (opens the drawer) + Sort. Clear is
          omitted here — the drawer header carries it and the badge shows state. */}
      <div className="flex items-center gap-2 @2xl:hidden">
        <FilterDrawer
          areaOptions={areaOptions}
          categories={categories}
          onChange={onChange}
          search={search}
        />
        <div className="ms-auto min-w-0">
          <SortMenu className="min-w-0 shrink" onChange={onChange} search={search} />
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

function SortMenu({
  search,
  onChange,
  className,
}: {
  search: SeekerSearchParams;
  onChange: FilterChange;
  className?: string;
}) {
  const { t } = useTranslation("seeker");
  const sort = search.sort ?? "relevance";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={filterPill(Boolean(search.sort), className)}>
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
          onValueChange={(value) =>
            onChange({ rating: value === "0" ? undefined : value === "4" ? 4 : 4.5 })
          }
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
      {/* No aria-label: the visible value ("Category" / "Category: Plumbing")
          is the trigger's accessible name. */}
      <ComboboxTrigger className={filterPill(selected.length > 0)}>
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
      {/* No aria-label: the visible value ("Area" / "Area: Lalmatia") is the
          trigger's accessible name. */}
      <ComboboxTrigger className={filterPill(Boolean(search.area))}>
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
  const categoryList = useScrollFade();
  const areaList = useScrollFade();
  const body = useScrollFade();
  const sectionId = useId();
  const categoryId = `${sectionId}-category`;
  const areaId = `${sectionId}-area`;
  const ratingId = `${sectionId}-rating`;
  const verifiedId = `${sectionId}-verified`;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FilterDraft>(() => pickDraft(search));

  const activeFacets = countActiveFacets(search);

  // Preview the result count for the staged (unapplied) draft while the drawer
  // is open, so the apply button can show how many providers will match. A
  // background refetch of the same filters is still the real count, so only an
  // initial load or placeholder (keepPreviousData) counts as pending.
  const previewFilters = toSearchFilters({ ...search, ...draft });
  const preview = useSearchQuery(previewFilters, { enabled: open });
  const countPending = preview.isPending || preview.isPlaceholderData;
  const countKnown = !countPending && !preview.isError && preview.data !== undefined;
  const count = preview.data?.providers.length ?? 0;

  const categoryName = (slug: string) => t(`categories.items.${slug}`, { defaultValue: slug });
  const categorySlugs = categories.map((category) => category.slug);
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
              <>
                <span
                  aria-hidden="true"
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 font-semibold text-primary-foreground text-xs tabular-nums"
                >
                  {activeFacets}
                </span>
                <span className="sr-only">
                  {`, ${t("search.activeFilters", { count: activeFacets })}`}
                </span>
              </>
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

        <div
          className="scroll-fade min-h-0 flex-1 divide-y divide-border/70 overflow-y-auto overscroll-contain px-4"
          onScroll={body.onScroll}
          ref={body.ref}
        >
          {categories.length > 0 ? (
            <section aria-labelledby={categoryId} className="space-y-3 py-4">
              <h3 className="font-medium text-sm" id={categoryId}>
                {t("search.categoryLabel")}
              </h3>
              <Combobox
                items={categorySlugs}
                itemToStringLabel={categoryName}
                multiple
                onValueChange={(value: string[]) =>
                  setDraft((current) => ({
                    ...current,
                    category: value.length > 0 ? [...value].sort() : undefined,
                  }))
                }
                value={draft.category ?? []}
              >
                <ComboboxTrigger aria-labelledby={categoryId} className={drawerFieldTrigger}>
                  <ComboboxValue>
                    {(value: string[]) => (
                      <span
                        className={cn(
                          "min-w-0 truncate",
                          value.length === 0 && "text-muted-foreground",
                        )}
                      >
                        {value.length === 0
                          ? t("search.allCategories")
                          : value.map(categoryName).join(", ")}
                      </span>
                    )}
                  </ComboboxValue>
                  <Icon
                    aria-hidden="true"
                    className={filterChevronClassName}
                    icon={ArrowDown01Icon}
                  />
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
            </section>
          ) : null}

          {areaOptions.length > 0 ? (
            <section aria-labelledby={areaId} className="space-y-3 py-4">
              <h3 className="font-medium text-sm" id={areaId}>
                {t("search.areaLabel")}
              </h3>
              <Combobox
                items={areaItems}
                itemToStringLabel={areaLabel}
                onValueChange={(value: string | null) =>
                  setDraft((current) => ({
                    ...current,
                    area: value && value !== AREA_ALL ? value : undefined,
                  }))
                }
                value={draft.area ?? AREA_ALL}
              >
                <ComboboxTrigger aria-labelledby={areaId} className={drawerFieldTrigger}>
                  <ComboboxValue>
                    {(value: string | null) => (
                      <span
                        className={cn(
                          "min-w-0 truncate",
                          (!value || value === AREA_ALL) && "text-muted-foreground",
                        )}
                      >
                        {value && value !== AREA_ALL ? value : t("search.areaAll")}
                      </span>
                    )}
                  </ComboboxValue>
                  <Icon
                    aria-hidden="true"
                    className={filterChevronClassName}
                    icon={ArrowDown01Icon}
                  />
                </ComboboxTrigger>
                <ComboboxContent>
                  <ComboboxInput placeholder={t("search.areaPlaceholder")} />
                  <ComboboxEmpty>{t("search.areaEmpty")}</ComboboxEmpty>
                  <ComboboxList
                    className="scroll-fade"
                    onScroll={areaList.onScroll}
                    ref={areaList.ref}
                  >
                    {(value: string) => (
                      <ComboboxItem key={value} value={value}>
                        {areaLabel(value)}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </section>
          ) : null}

          <section aria-labelledby={ratingId} className="space-y-3 py-4">
            <h3 className="font-medium text-sm" id={ratingId}>
              {t("search.ratingLabel")}
            </h3>
            <RadioGroup
              aria-labelledby={ratingId}
              onValueChange={(value) =>
                setDraft((current) => ({
                  ...current,
                  rating: value === "0" ? undefined : value === "4" ? 4 : 4.5,
                }))
              }
              value={draftRating}
            >
              {ratingValues.map((value) => (
                <FieldLabel className="w-full items-center gap-3 py-0.5" key={value}>
                  <RadioGroupItem value={value} />
                  <span className="text-sm">{t(ratingLabelKey(value))}</span>
                </FieldLabel>
              ))}
            </RadioGroup>
          </section>

          <section aria-labelledby={verifiedId} className="space-y-3 py-4">
            <h3 className="font-medium text-sm" id={verifiedId}>
              {t("search.verifiedTitle")}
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
