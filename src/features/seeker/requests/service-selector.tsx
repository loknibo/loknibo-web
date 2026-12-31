import { type CSSProperties, type ReactNode, useId, useMemo, useRef, useState } from "react";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  MultiplicationSignIcon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/i18n/locales";

import { iconForCategory } from "../components/category-icon";
import { ServicePrice } from "../components/service-price";
import type { ProviderServiceOffering, ServiceCatalogEntry } from "../types";

import {
  countGraphemes,
  createCatalogItem,
  createCustomItem,
  createOfferingItem,
  MAX_CUSTOM_ITEMS,
  MAX_CUSTOM_LABEL_LENGTH,
  MAX_ITEMS,
  MAX_NOTE_LENGTH,
  MIN_CUSTOM_LABEL_LENGTH,
  NOTE_COUNTER_THRESHOLD,
  type RequestDraftItem,
} from "./request-form";

// Above this size the open catalog switches from inline category sections to a
// tile grid with drill-in, so the step stays light when small and scannable as
// the catalog and its subcategories grow. Matches the approved spec.
const INLINE_CATEGORY_LIMIT = 8;
const INLINE_SERVICE_LIMIT = 24;
// Per-item stagger delays (ms), non-uniform, capped; items past the list use
// the final value so a long list never feels slow.
const STAGGER_DELAYS = [0, 35, 65, 90, 110, 125];

function staggerDelay(index: number): string {
  return `${STAGGER_DELAYS[index] ?? STAGGER_DELAYS[STAGGER_DELAYS.length - 1]}ms`;
}

// A stable identity for a selection, independent of the ephemeral draft-item
// key, so a per-item note can be remembered across deselect/reselect.
function selectionIdOf(item: RequestDraftItem): string {
  if (item.source === "offering") {
    return `off:${item.offeringId}`;
  }
  if (item.source === "catalog") {
    return `cat:${item.serviceSlug}`;
  }
  return `cst:${item.customLabel ?? ""}`;
}

function normalize(value: string): string {
  return value.normalize("NFC").toLowerCase().trim();
}

type Selectable = {
  selectionId: string;
  name: string;
  categorySlug: string;
  subcategorySlug: string | null;
  trailing?: ReactNode;
  breadcrumb?: string;
};

export type ServiceSelectorProps = {
  mode: "direct" | "open";
  providerName: string | null;
  offerings: ProviderServiceOffering[];
  catalog: ServiceCatalogEntry[] | undefined;
  catalogError?: boolean;
  initialCategory: string | null;
  items: RequestDraftItem[];
  locale: Locale;
  showErrors?: boolean;
  error?: string;
  onAdd: (item: RequestDraftItem) => void;
  onRemove: (key: string) => void;
  onRetry?: () => void;
  onNoteChange: (key: string, note: string) => void;
};

export function ServiceSelector(props: ServiceSelectorProps) {
  const { mode, providerName, offerings, catalog, items, locale, showErrors, error } = props;
  const { t } = useTranslation("seeker");
  const baseId = useId();

  const [query, setQuery] = useState("");
  const [openCategory, setOpenCategory] = useState<string | null>(props.initialCategory);
  const [customOpen, setCustomOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  // Notes are remembered by stable selection id so reselecting a service (or
  // re-adding an identical custom item) restores a note the seeker had written.
  const noteMemory = useRef(new Map<string, string>());

  const serviceName = (slug: string): string =>
    t(`services.items.${slug}` as "services.items.wiring", { defaultValue: slug });
  const categoryName = (slug: string): string =>
    t(`categories.items.${slug}` as "categories.items.cleaning", { defaultValue: slug });
  const subcategoryName = (slug: string): string =>
    t(`subcategories.items.${slug}` as "subcategories.items.wiring", { defaultValue: slug });

  const itemBySelectionId = useMemo(() => {
    const map = new Map<string, RequestDraftItem>();
    for (const item of items) {
      map.set(selectionIdOf(item), item);
    }
    return map;
  }, [items]);

  const customItems = items.filter((item) => item.source === "custom");
  const atItemLimit = items.length >= MAX_ITEMS;
  const atCustomLimit = customItems.length >= MAX_CUSTOM_ITEMS;

  const removeItem = (item: RequestDraftItem) => {
    noteMemory.current.set(selectionIdOf(item), item.note);
    props.onRemove(item.key);
    setAnnouncement(t("requestForm.service.removed", { service: displayName(item) }));
  };

  const displayName = (item: RequestDraftItem): string =>
    item.source === "custom" ? (item.customLabel ?? "") : serviceName(item.serviceSlug);

  const addBuilt = (item: RequestDraftItem, selectionId: string) => {
    const saved = noteMemory.current.get(selectionId);
    if (saved) {
      item.note = saved;
    }
    props.onAdd(item);
    setAnnouncement(
      saved
        ? t("requestForm.service.noteRestored", { service: displayName(item) })
        : t("requestForm.service.added", { service: displayName(item) }),
    );
  };

  const toggleOffering = (offering: ProviderServiceOffering) => {
    const existing = itemBySelectionId.get(`off:${offering.id}`);
    if (existing) {
      removeItem(existing);
      return;
    }
    if (atItemLimit) {
      return;
    }
    addBuilt(createOfferingItem(offering), `off:${offering.id}`);
  };

  const toggleCatalog = (entry: ServiceCatalogEntry) => {
    const existing = itemBySelectionId.get(`cat:${entry.slug}`);
    if (existing) {
      removeItem(existing);
      return;
    }
    if (atItemLimit) {
      return;
    }
    addBuilt(createCatalogItem(entry), `cat:${entry.slug}`);
  };

  const addCustom = (label: string, categorySlug: string | null) => {
    const trimmed = label.trim();
    const selectionId = `cst:${trimmed}`;
    if (!trimmed || itemBySelectionId.has(selectionId) || atItemLimit || atCustomLimit) {
      return;
    }
    addBuilt(createCustomItem({ label: trimmed, categorySlug }), selectionId);
  };

  const handleNoteChange = (item: RequestDraftItem, note: string) => {
    noteMemory.current.set(selectionIdOf(item), note);
    props.onNoteChange(item.key, note);
  };

  const openCustomForm = () => {
    setCustomOpen(true);
  };

  // --- open catalog browse model -------------------------------------------
  const categorySlugs = useMemo(() => {
    if (!catalog) {
      return [] as string[];
    }
    const seen: string[] = [];
    for (const entry of catalog) {
      if (!seen.includes(entry.categorySlug)) {
        seen.push(entry.categorySlug);
      }
    }
    return seen;
  }, [catalog]);

  const useTiles =
    mode === "open" &&
    catalog !== undefined &&
    (categorySlugs.length > INLINE_CATEGORY_LIMIT || catalog.length > INLINE_SERVICE_LIMIT);

  const normalizedQuery = normalize(query);
  const searching = normalizedQuery.length >= 2;
  const showSearch = mode === "open" || offerings.length > 10;

  // Build the selectable list for the current view. The dataset is small, so
  // these derive inline each render rather than memoizing closures over `t`.
  const openSelectables: Selectable[] = (catalog ?? []).map((entry) => ({
    selectionId: `cat:${entry.slug}`,
    name: serviceName(entry.slug),
    categorySlug: entry.categorySlug,
    subcategorySlug: entry.subcategorySlug,
  }));

  const directSelectables: Selectable[] = offerings.map((offering) => ({
    selectionId: `off:${offering.id}`,
    name: serviceName(offering.serviceSlug),
    categorySlug: offering.categorySlug,
    subcategorySlug: null,
    trailing: <ServicePrice locale={locale} pricing={offering} />,
  }));

  const allSelectables = mode === "open" ? openSelectables : directSelectables;

  const matchesQuery = (selectable: Selectable): boolean => {
    if (selectable.name && normalize(selectable.name).includes(normalizedQuery)) {
      return true;
    }
    const entry = mode === "open" ? catalogBySlugFromId(catalog, selectable.selectionId) : null;
    if (entry) {
      const pool = [...entry.keywords.en, ...entry.keywords.bn, entry.slug];
      if (pool.some((keyword) => normalize(keyword).includes(normalizedQuery))) {
        return true;
      }
    }
    const category = categoryName(selectable.categorySlug);
    return Boolean(category) && normalize(category).includes(normalizedQuery);
  };

  const searchResults: Selectable[] = searching
    ? allSelectables.filter(matchesQuery).map((selectable) => ({
        ...selectable,
        breadcrumb: selectable.subcategorySlug
          ? `${categoryName(selectable.categorySlug)} › ${subcategoryName(selectable.subcategorySlug)}`
          : categoryName(selectable.categorySlug),
      }))
    : [];

  const isSelected = (selectionId: string): boolean => itemBySelectionId.has(selectionId);
  const isDisabled = (selectionId: string): boolean => atItemLimit && !isSelected(selectionId);

  const onToggle = (selectable: Selectable) => {
    if (selectable.selectionId.startsWith("off:")) {
      const offering = offerings.find((item) => `off:${item.id}` === selectable.selectionId);
      if (offering) {
        toggleOffering(offering);
      }
      return;
    }
    const entry = catalog?.find((item) => `cat:${item.slug}` === selectable.selectionId);
    if (entry) {
      toggleCatalog(entry);
    }
  };

  const renderRow = (selectable: Selectable) => {
    const selected = isSelected(selectable.selectionId);
    const item = itemBySelectionId.get(selectable.selectionId);
    return (
      <ServiceRow
        baseId={baseId}
        breadcrumb={selectable.breadcrumb}
        disabled={isDisabled(selectable.selectionId)}
        item={selected ? item : undefined}
        key={selectable.selectionId}
        name={selectable.name}
        onNoteChange={handleNoteChange}
        onToggle={() => onToggle(selectable)}
        selected={selected}
        showErrors={showErrors}
        trailing={selectable.trailing}
      />
    );
  };

  // Group selectables by subcategory (preserving order). A single (or all-null)
  // group renders without subheadings.
  const renderCategoryBody = (selectables: Selectable[]) => {
    const groups: Array<{ sub: string | null; rows: Selectable[] }> = [];
    for (const selectable of selectables) {
      const existing = groups.find((group) => group.sub === selectable.subcategorySlug);
      if (existing) {
        existing.rows.push(selectable);
      } else {
        groups.push({ sub: selectable.subcategorySlug, rows: [selectable] });
      }
    }
    const meaningful = groups.filter((group) => group.sub !== null);
    if (meaningful.length < 2) {
      return <ul className="space-y-2">{selectables.map(renderRow)}</ul>;
    }
    return (
      <div className="space-y-4">
        {groups.map((group) => (
          <div key={group.sub ?? "_"}>
            {group.sub ? (
              <h4 className="mb-2 text-xs font-medium text-muted-foreground">
                {subcategoryName(group.sub)}
              </h4>
            ) : null}
            <ul className="space-y-2">{group.rows.map(renderRow)}</ul>
          </div>
        ))}
      </div>
    );
  };

  const selectablesForCategory = (categorySlug: string) =>
    allSelectables.filter((selectable) => selectable.categorySlug === categorySlug);

  const selectedCountForCategory = (categorySlug: string) =>
    allSelectables.filter(
      (selectable) =>
        selectable.categorySlug === categorySlug && isSelected(selectable.selectionId),
    ).length;

  // --- render ---------------------------------------------------------------
  let content: ReactNode;
  if (mode === "open" && catalog === undefined) {
    content = (
      <div aria-busy="true" className="space-y-2">
        <Skeleton className="h-12 rounded-2xl" />
        <Skeleton className="h-12 rounded-2xl" />
        <Skeleton className="h-12 rounded-2xl" />
      </div>
    );
  } else if (mode === "open" && props.catalogError) {
    content = (
      <div className="rounded-2xl border border-border p-5 text-center">
        <p className="text-sm font-medium">{t("requestForm.service.loadErrorTitle")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t("requestForm.service.loadError")}</p>
        {props.onRetry ? (
          <Button
            className="mt-3"
            onClick={props.onRetry}
            size="sm"
            type="button"
            variant="outline"
          >
            {t("states.retry")}
          </Button>
        ) : null}
      </div>
    );
  } else if (searching) {
    content =
      searchResults.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-5 text-center">
          <p className="text-sm font-medium">
            {t("requestForm.service.noMatchTitle", { query: query.trim() })}
          </p>
          <div className="mt-3 flex flex-col items-center gap-2">
            <Button onClick={openCustomForm} size="sm" type="button">
              {t("requestForm.service.noMatchCustom", { query: query.trim() })}
            </Button>
            <Button onClick={() => setQuery("")} size="sm" type="button" variant="ghost">
              {t("requestForm.service.browseCategories")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {categorySlugs
            .concat(mode === "direct" ? uniqueCategories(directSelectables) : [])
            .filter((slug, index, all) => all.indexOf(slug) === index)
            .map((slug) => {
              const rows = searchResults.filter((result) => result.categorySlug === slug);
              if (rows.length === 0) {
                return null;
              }
              const headingId = `${baseId}-search-${slug}`;
              return (
                <section aria-labelledby={headingId} key={slug}>
                  <h3 className="mb-2 text-sm font-semibold" id={headingId}>
                    {categoryName(slug)}
                  </h3>
                  <ul className="space-y-2">{rows.map(renderRow)}</ul>
                </section>
              );
            })}
        </div>
      );
  } else if (useTiles && openCategory === null) {
    content = (
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {categorySlugs.map((slug, index) => {
          const total = selectablesForCategory(slug).length;
          const selectedCount = selectedCountForCategory(slug);
          const label =
            selectedCount > 0
              ? t("requestForm.service.tileLabelSelected", {
                  category: categoryName(slug),
                  count: t("requestForm.service.serviceCount", { count: total }),
                  selected: t("requestForm.service.selectedCount", { count: selectedCount }),
                })
              : t("requestForm.service.tileLabel", {
                  category: categoryName(slug),
                  count: t("requestForm.service.serviceCount", { count: total }),
                });
          return (
            <li
              className="stagger-item"
              key={slug}
              style={{ "--stagger-delay": staggerDelay(index) } as CSSProperties}
            >
              <button
                aria-label={label}
                className="flex size-full flex-col gap-2 rounded-2xl border border-border bg-card p-3 text-start transition-colors hover:bg-input/40 active:scale-[0.97]"
                onClick={() => setOpenCategory(slug)}
                type="button"
              >
                <Icon
                  aria-hidden="true"
                  className="size-5 text-brand-primary"
                  icon={iconForCategory(slug)}
                />
                <span className="text-sm font-medium leading-snug">{categoryName(slug)}</span>
                <span className="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                  {t("requestForm.service.serviceCount", { count: total })}
                  {selectedCount > 0 ? (
                    <span className="inline-flex items-center rounded-full bg-brand-primary px-1.5 text-[11px] font-medium text-white">
                      {selectedCount}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    );
  } else if (useTiles && openCategory !== null) {
    const headingId = `${baseId}-cat-${openCategory}`;
    content = (
      <div>
        <div className="mb-3 flex items-center gap-1">
          <Button onClick={() => setOpenCategory(null)} size="sm" type="button" variant="ghost">
            <Icon aria-hidden="true" className="rtl:-scale-x-100" icon={ArrowLeft01Icon} />
            {t("requestForm.service.backToCategories")}
          </Button>
        </div>
        <h3 className="mb-2 text-base font-semibold" id={headingId} tabIndex={-1}>
          {categoryName(openCategory)}
        </h3>
        {renderCategoryBody(selectablesForCategory(openCategory))}
      </div>
    );
  } else {
    // Inline: every category as a section (light, below the threshold).
    const categoriesToRender =
      mode === "open" ? categorySlugs : uniqueCategories(directSelectables);
    content =
      allSelectables.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t("requestForm.service.noOfferings", { provider: providerName ?? "" })}
        </p>
      ) : (
        <div className="space-y-5">
          {categoriesToRender.map((slug, index) => {
            const headingId = `${baseId}-inline-${slug}`;
            return (
              <section
                aria-labelledby={headingId}
                className="stagger-item"
                key={slug}
                style={{ "--stagger-delay": staggerDelay(index) } as CSSProperties}
              >
                <h3 className="mb-2 text-sm font-semibold" id={headingId}>
                  {categoryName(slug)}
                </h3>
                {renderCategoryBody(selectablesForCategory(slug))}
              </section>
            );
          })}
        </div>
      );
  }

  const customLinkLabel =
    mode === "direct"
      ? t("requestForm.service.customLinkDirect", { provider: providerName ?? "" })
      : t("requestForm.service.customLink");

  return (
    <fieldset>
      <legend className="text-lg font-semibold tracking-tight">
        {mode === "direct" && providerName
          ? t("requestForm.service.directTitle", { provider: providerName })
          : t("requestForm.service.title")}
      </legend>
      <p className="mt-1 text-sm text-muted-foreground">
        {mode === "direct"
          ? t("requestForm.service.directHelp")
          : t("requestForm.service.openHelp")}
      </p>

      {showSearch ? (
        <div className="relative mt-4">
          <Icon
            aria-hidden="true"
            className="-translate-y-1/2 absolute inset-s-3 top-1/2 size-4 text-muted-foreground"
            icon={Search01Icon}
          />
          <Input
            aria-label={
              mode === "direct"
                ? t("requestForm.service.searchLabelDirect", { provider: providerName ?? "" })
                : t("requestForm.service.searchLabel")
            }
            className="ps-10"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("requestForm.service.searchPlaceholder")}
            type="search"
            value={query}
          />
          {query ? (
            <button
              aria-label={t("requestForm.service.searchClear")}
              className="-translate-y-1/2 absolute inset-e-2 top-1/2 grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-input/60"
              onClick={() => setQuery("")}
              type="button"
            >
              <Icon aria-hidden="true" className="size-4" icon={Cancel01Icon} />
            </button>
          ) : null}
        </div>
      ) : null}

      {items.length > 0 ? (
        <SelectedTray displayName={displayName} items={items} onRemove={removeItem} />
      ) : null}

      {atItemLimit ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {t("requestForm.service.limitReached", { max: MAX_ITEMS })}
        </p>
      ) : null}

      <div className="mt-4">
        {customItems.length > 0 ? (
          <section aria-labelledby={`${baseId}-custom-heading`} className="mb-5">
            <h3 className="mb-2 text-sm font-semibold" id={`${baseId}-custom-heading`}>
              {t("requestForm.service.describedByYou")}
            </h3>
            <ul className="space-y-2">
              {customItems.map((item) => (
                <ServiceRow
                  badge={t("requestForm.service.customBadge")}
                  baseId={baseId}
                  item={item}
                  key={item.key}
                  name={item.customLabel ?? ""}
                  onNoteChange={handleNoteChange}
                  onToggle={() => removeItem(item)}
                  selected
                  showErrors={showErrors}
                  trailing={
                    mode === "direct" ? (
                      <span className="text-xs text-muted-foreground">
                        {t("requestForm.service.customQuoteNote", { provider: providerName ?? "" })}
                      </span>
                    ) : undefined
                  }
                />
              ))}
            </ul>
          </section>
        ) : null}

        {content}
      </div>

      <div className="mt-4">
        {customOpen ? (
          <CustomServiceForm
            atCustomLimit={atCustomLimit}
            categorySlugs={categorySlugs}
            categoryName={categoryName}
            initialLabel={searching ? query.trim() : ""}
            mode={mode}
            onCancel={() => setCustomOpen(false)}
            onSubmit={(label, categorySlug) => {
              addCustom(label, categorySlug);
              setCustomOpen(false);
              setQuery("");
            }}
          />
        ) : (
          <Button
            className="h-auto px-0 text-brand-primary"
            onClick={openCustomForm}
            size="sm"
            type="button"
            variant="link"
          >
            {customLinkLabel}
            <Icon aria-hidden="true" className="rtl:-scale-x-100" icon={ArrowRight01Icon} />
          </Button>
        )}
      </div>

      {error ? <FieldError className="error-reveal mt-3">{error}</FieldError> : null}

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </fieldset>
  );
}

// A catalog entry resolved from a "cat:<slug>" selection id, for keyword search.
function catalogBySlugFromId(
  catalog: ServiceCatalogEntry[] | undefined,
  selectionId: string,
): ServiceCatalogEntry | null {
  if (!catalog || !selectionId.startsWith("cat:")) {
    return null;
  }
  const slug = selectionId.slice(4);
  return catalog.find((entry) => entry.slug === slug) ?? null;
}

function uniqueCategories(selectables: Selectable[]): string[] {
  const seen: string[] = [];
  for (const selectable of selectables) {
    if (!seen.includes(selectable.categorySlug)) {
      seen.push(selectable.categorySlug);
    }
  }
  return seen;
}

function ServiceRow({
  baseId,
  name,
  trailing,
  breadcrumb,
  badge,
  selected,
  disabled,
  item,
  showErrors,
  onToggle,
  onNoteChange,
}: {
  baseId: string;
  name: string;
  trailing?: ReactNode;
  breadcrumb?: string;
  badge?: string;
  selected: boolean;
  disabled?: boolean;
  item: RequestDraftItem | undefined;
  showErrors?: boolean;
  onToggle: () => void;
  onNoteChange: (item: RequestDraftItem, note: string) => void;
}) {
  const descId = breadcrumb ? `${baseId}-desc-${name}` : undefined;
  return (
    <li
      className={cn(
        "rounded-2xl border",
        selected ? "border-brand-primary bg-brand-soft/40" : "border-input",
      )}
    >
      <button
        aria-describedby={descId}
        aria-pressed={selected}
        className={cn(
          "flex w-full items-start gap-3 rounded-[calc(var(--radius-2xl)-1px)] px-4 py-3 text-start transition-colors",
          !selected && !disabled && "hover:bg-input/40",
          disabled && "cursor-not-allowed opacity-50",
        )}
        disabled={disabled}
        onClick={onToggle}
        type="button"
      >
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
            selected ? "border-brand-primary bg-brand-primary text-white" : "border-input",
          )}
        >
          {selected ? <Icon className="size-3.5" icon={Tick02Icon} strokeWidth={2.5} /> : null}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className={cn("text-sm font-medium", selected && "text-brand-primary")}>
              {name}
            </span>
            {badge ? (
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                {badge}
              </span>
            ) : null}
          </span>
          {breadcrumb ? (
            <span className="mt-0.5 block text-xs text-muted-foreground" id={descId}>
              {breadcrumb}
            </span>
          ) : null}
        </span>
        {trailing ? <span className="mt-0.5 shrink-0">{trailing}</span> : null}
      </button>

      {selected && item ? (
        <NoteRegion
          baseId={baseId}
          item={item}
          onChange={onNoteChange}
          serviceName={name}
          showErrors={showErrors}
        />
      ) : null}
    </li>
  );
}

function NoteRegion({
  baseId,
  item,
  serviceName,
  showErrors,
  onChange,
}: {
  baseId: string;
  item: RequestDraftItem;
  serviceName: string;
  showErrors?: boolean;
  onChange: (item: RequestDraftItem, note: string) => void;
}) {
  const { t } = useTranslation("seeker");
  const [open, setOpen] = useState(item.note.trim().length > 0);
  const fieldId = `${baseId}-note-${item.key}`;
  const length = countGraphemes(item.note);
  const over = length > MAX_NOTE_LENGTH;

  if (!open) {
    return (
      <div className="note-reveal ps-12 pe-4 pb-3">
        <Button
          aria-expanded={false}
          onClick={() => setOpen(true)}
          size="sm"
          type="button"
          variant="ghost"
        >
          {t("requestForm.service.noteAdd")}
        </Button>
      </div>
    );
  }

  return (
    <div className="note-reveal ps-12 pe-4 pb-3">
      <Label className="text-xs text-muted-foreground" htmlFor={fieldId}>
        {t("requestForm.service.noteLabel")}
      </Label>
      <textarea
        aria-describedby={over && showErrors ? `${fieldId}-error` : undefined}
        aria-invalid={over && showErrors ? true : undefined}
        aria-label={t("requestForm.service.noteAccessible", { service: serviceName })}
        className="mt-1 min-h-16 w-full rounded-xl border border-input bg-input/30 px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[1px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
        id={fieldId}
        onBlur={() => {
          if (!item.note.trim()) {
            setOpen(false);
          }
        }}
        onChange={(event) => onChange(item, event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !item.note.trim()) {
            setOpen(false);
          }
        }}
        placeholder={t("requestForm.service.notePlaceholder")}
        rows={2}
        value={item.note}
      />
      <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {over && showErrors ? (
            <FieldError className="error-reveal" id={`${fieldId}-error`}>
              {t("requestForm.errors.noteLong", { max: MAX_NOTE_LENGTH })}
            </FieldError>
          ) : null}
        </span>
        {length >= NOTE_COUNTER_THRESHOLD ? (
          <span className={cn("tabular-nums", over && "text-destructive")}>
            {t("requestForm.service.counter", { count: length, max: MAX_NOTE_LENGTH })}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function SelectedTray({
  items,
  displayName,
  onRemove,
}: {
  items: RequestDraftItem[];
  displayName: (item: RequestDraftItem) => string;
  onRemove: (item: RequestDraftItem) => void;
}) {
  const { t } = useTranslation("seeker");
  return (
    <section
      aria-label={t("requestForm.service.trayLabel")}
      className="tray-reveal mt-4 rounded-2xl border border-border bg-muted/40 p-2.5"
    >
      <p className="px-1 text-xs font-medium text-muted-foreground">
        {t("requestForm.service.trayCount", { count: items.length })}
      </p>
      <ul className="mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5">
        {items.map((item) => {
          const name = displayName(item);
          const hasNote = item.note.trim().length > 0;
          return (
            <li className="chip-add shrink-0" key={item.key}>
              <span className="flex items-center gap-1 rounded-full border border-border bg-card py-1 ps-3 pe-1 text-xs">
                <span className="max-w-40 truncate" title={name}>
                  {name}
                </span>
                <button
                  aria-label={
                    hasNote
                      ? t("requestForm.service.trayHasNote", { service: name })
                      : t("requestForm.service.trayRemove", { service: name })
                  }
                  className="grid size-5 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-input/60"
                  onClick={() => onRemove(item)}
                  type="button"
                >
                  <Icon aria-hidden="true" className="size-3.5" icon={MultiplicationSignIcon} />
                </button>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CustomServiceForm({
  mode,
  categorySlugs,
  categoryName,
  initialLabel,
  atCustomLimit,
  onSubmit,
  onCancel,
}: {
  mode: "direct" | "open";
  categorySlugs: string[];
  categoryName: (slug: string) => string;
  initialLabel: string;
  atCustomLimit: boolean;
  onSubmit: (label: string, categorySlug: string | null) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation("seeker");
  const labelId = useId();
  const [label, setLabel] = useState(initialLabel);
  const [category, setCategory] = useState("");
  const length = countGraphemes(label.trim());
  const valid = length >= MIN_CUSTOM_LABEL_LENGTH && length <= MAX_CUSTOM_LABEL_LENGTH;

  return (
    <div className="form-reveal rounded-2xl border border-border bg-card p-4">
      <h3 className="text-sm font-semibold">{t("requestForm.service.customHeading")}</h3>
      <div className="mt-3 space-y-1.5">
        <Label htmlFor={labelId}>{t("requestForm.service.customLabelLabel")}</Label>
        <Input
          autoFocus
          id={labelId}
          maxLength={MAX_CUSTOM_LABEL_LENGTH + 20}
          onChange={(event) => setLabel(event.target.value)}
          placeholder={t("requestForm.service.customLabelPlaceholder")}
          value={label}
        />
      </div>
      {mode === "open" ? (
        <div className="mt-3 space-y-1.5">
          <Label>{t("requestForm.service.customCategoryLabel")}</Label>
          <Select onValueChange={(value) => setCategory(String(value))} value={category}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("requestForm.service.customCategoryUnsure")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">{t("requestForm.service.customCategoryUnsure")}</SelectItem>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>{t("requestForm.service.customCategoryGroup")}</SelectLabel>
                {categorySlugs.map((slug) => (
                  <SelectItem key={slug} value={slug}>
                    {categoryName(slug)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      ) : null}
      {atCustomLimit ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {t("requestForm.service.customLimitReached", { max: MAX_CUSTOM_ITEMS })}
        </p>
      ) : null}
      <div className="mt-4 flex items-center gap-2">
        <Button
          disabled={!valid || atCustomLimit}
          onClick={() => onSubmit(label, category || null)}
          size="sm"
          type="button"
        >
          {t("requestForm.service.customAdd")}
        </Button>
        <Button onClick={onCancel} size="sm" type="button" variant="ghost">
          {t("requestForm.service.customCancel")}
        </Button>
      </div>
    </div>
  );
}
