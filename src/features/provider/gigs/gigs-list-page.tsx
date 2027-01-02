import { useMemo, useState } from "react";

import { PlusSignIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

import { ProviderPage, ProviderPageHeader } from "../components/provider-page";

import { GigCard } from "./components/gig-card";
import type { GigStatus, ProviderGig } from "./types";
import { gigStartingPrice } from "./types";
import { useGigActions } from "./use-gig-actions";
import { useGigsQuery } from "./use-gigs";

type StatusFilter = "all" | GigStatus;
type SortOption = "recent" | "title" | "priceLow" | "priceHigh";

const statusFilters: StatusFilter[] = ["all", "published", "draft", "paused", "archived"];

function sortGigs(gigs: ProviderGig[], sort: SortOption): ProviderGig[] {
  const copy = [...gigs];
  switch (sort) {
    case "title":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "priceLow":
    case "priceHigh": {
      const direction = sort === "priceLow" ? 1 : -1;
      return copy.sort((a, b) => {
        const priceA = gigStartingPrice(a);
        const priceB = gigStartingPrice(b);
        // Gigs without an advertised price always sort last.
        if (priceA === null && priceB === null) {
          return 0;
        }
        if (priceA === null) {
          return 1;
        }
        if (priceB === null) {
          return -1;
        }
        return (priceA - priceB) * direction;
      });
    }
    default:
      return copy.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
}

const sortOptions: SortOption[] = ["recent", "title", "priceLow", "priceHigh"];

export function GigsListPage() {
  const { t } = useTranslation("provider");
  const { t: tSeeker } = useTranslation("seeker");
  const { data: gigs, isLoading } = useGigsQuery();

  // Resolved sort labels, so the trigger shows the label (not the raw value)
  // and the list stays a single source of option text.
  const sortLabels: Record<SortOption, string> = {
    recent: t("gigs.filters.sortRecent"),
    title: t("gigs.filters.sortTitle"),
    priceLow: t("gigs.filters.sortPriceLow"),
    priceHigh: t("gigs.filters.sortPriceHigh"),
  };
  const { changeStatus, duplicateGig, actionPending } = useGigActions();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortOption>("recent");
  const [archiveTarget, setArchiveTarget] = useState<ProviderGig | null>(null);

  const allGigs = useMemo(() => gigs ?? [], [gigs]);

  const categories = useMemo(() => {
    const slugs = new Set(allGigs.map((gig) => gig.categorySlug));
    return [...slugs].sort();
  }, [allGigs]);

  const visibleGigs = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = allGigs.filter((gig) => {
      if (statusFilter !== "all" && gig.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && gig.categorySlug !== categoryFilter) {
        return false;
      }
      if (query && !`${gig.title} ${gig.shortDescription}`.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
    return sortGigs(filtered, sort);
  }, [allGigs, search, statusFilter, categoryFilter, sort]);

  const confirmArchive = () => {
    if (!archiveTarget) {
      return;
    }
    const target = archiveTarget;
    setArchiveTarget(null);
    changeStatus(target, "archived");
  };

  const hasGigs = allGigs.length > 0;
  const hasVisible = visibleGigs.length > 0;

  return (
    <ProviderPage>
      <ProviderPageHeader
        actions={
          <LocalizedLink className={buttonVariants({ size: "default" })} to="/provider/gigs/new">
            <Icon aria-hidden="true" icon={PlusSignIcon} />
            {t("gigs.new")}
          </LocalizedLink>
        }
        description={t("gigs.subtitle")}
        title={t("gigs.title")}
      />

      {isLoading ? (
        <div className="mt-8 space-y-3" aria-busy="true" role="status">
          <span className="sr-only">{t("meta.gigs.title")}</span>
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      ) : !hasGigs ? (
        <EmptyGigs />
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-3">
            <div className="relative">
              <Icon
                aria-hidden="true"
                className="-translate-y-1/2 absolute start-3 top-1/2 size-4 text-muted-foreground"
                icon={Search01Icon}
              />
              <Input
                aria-label={t("gigs.searchPlaceholder")}
                className="ps-9"
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("gigs.searchPlaceholder")}
                type="search"
                value={search}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <SegmentedControl className="max-w-full overflow-x-auto">
                {statusFilters.map((value) => (
                  <SegmentedControlItem
                    aria-current={statusFilter === value ? "page" : undefined}
                    key={value}
                    onClick={() => setStatusFilter(value)}
                  >
                    {t(`gigs.filters.${value === "all" ? "all" : value}`)}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>

              <div className="flex items-center gap-2">
                {categories.length > 1 ? (
                  <Select
                    onValueChange={(value) => setCategoryFilter(value ?? "all")}
                    value={categoryFilter}
                  >
                    <SelectTrigger aria-label={t("gigs.filters.categoryLabel")} size="sm">
                      <SelectValue>
                        {(value) =>
                          value && value !== "all"
                            ? tSeeker(`categories.items.${value}`, {
                                defaultValue: value as string,
                              })
                            : t("gigs.filters.allCategories")
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="all">{t("gigs.filters.allCategories")}</SelectItem>
                        <CategoryItems slugs={categories} />
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                ) : null}

                <Select
                  onValueChange={(value) => setSort((value as SortOption | null) ?? "recent")}
                  value={sort}
                >
                  <SelectTrigger aria-label={t("gigs.filters.sortLabel")} size="sm">
                    <SelectValue>
                      {(value) => sortLabels[(value as SortOption | null) ?? "recent"]}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {sortOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {sortLabels[option]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              {t("gigs.count", { count: visibleGigs.length })}
            </p>
          </div>

          {hasVisible ? (
            <ul className="mt-4 space-y-3">
              {visibleGigs.map((gig) => (
                <GigCard
                  actionPending={actionPending}
                  gig={gig}
                  key={gig.id}
                  onArchiveRequest={() => setArchiveTarget(gig)}
                  onDuplicate={() => duplicateGig(gig)}
                  onStatusChange={(status) => changeStatus(gig, status)}
                />
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-14 text-center">
              <p className="font-medium text-foreground">{t("gigs.empty.noResultsTitle")}</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                {t("gigs.empty.noResultsBody")}
              </p>
              <button
                className="mt-4 text-sm font-medium text-brand-primary hover:underline"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setCategoryFilter("all");
                }}
                type="button"
              >
                {t("gigs.empty.clear")}
              </button>
            </div>
          )}
        </>
      )}

      <AlertDialog
        onOpenChange={(open) => !open && setArchiveTarget(null)}
        open={archiveTarget !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("gigs.archiveConfirm.title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("gigs.archiveConfirm.body")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("gigs.archiveConfirm.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                confirmArchive();
              }}
              variant="destructive"
            >
              {t("gigs.archiveConfirm.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ProviderPage>
  );
}

function CategoryItems({ slugs }: { slugs: string[] }) {
  const { t } = useTranslation("seeker");
  return (
    <>
      {slugs.map((slug) => (
        <SelectItem key={slug} value={slug}>
          {t(`categories.items.${slug}`, { defaultValue: slug })}
        </SelectItem>
      ))}
    </>
  );
}

function EmptyGigs() {
  const { t } = useTranslation("provider");
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
      <h2 className="font-medium text-card-title">{t("gigs.empty.title")}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        {t("gigs.empty.body")}
      </p>
      <LocalizedLink
        className={buttonVariants({ className: "mt-6", size: "default" })}
        to="/provider/gigs/new"
      >
        <Icon aria-hidden="true" icon={PlusSignIcon} />
        {t("gigs.empty.action")}
      </LocalizedLink>
    </div>
  );
}
