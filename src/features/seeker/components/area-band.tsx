import { Location01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";

import { useServiceAreasQuery } from "../hooks/use-seeker-discovery";
import { useSeekerLocation } from "../location/seeker-location-context";
import type { ServiceArea } from "../types";

import { SeekerLink } from "./seeker-link";

const commaPattern = /,(.+)/;

function splitAreaLabel(label: string): { area: string; city: string } {
  const [area, city] = label.split(commaPattern);
  return { area: area?.trim() ?? label, city: city?.trim() ?? "" };
}

// The discovery hub's headline "browse by area" block. Every area card is a
// deep link into the search page filtered by that public service area; this
// block never renders a provider list of its own and never implies proximity.
export function AreaBand() {
  const { t } = useTranslation(["seeker", "common"]);
  const { location } = useSeekerLocation();
  const { data: areas, error, isLoading, refetch } = useServiceAreasQuery();

  const activeLabel = location?.label.trim().toLowerCase();
  // Surface the active service area first so "Your area" is easy to find,
  // without reordering by any computed distance.
  const ordered = areas
    ? [...areas].sort((first, second) => {
        const firstActive = first.label.trim().toLowerCase() === activeLabel;
        const secondActive = second.label.trim().toLowerCase() === activeLabel;
        return Number(secondActive) - Number(firstActive);
      })
    : [];

  if (!isLoading && !error && ordered.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="explore-areas-heading" className="mt-10">
      <div
        className="provider-cover rounded-2xl border border-border p-4 sm:p-5"
        data-accent="teal"
      >
        <h2 className="text-lg font-semibold tracking-tight" id="explore-areas-heading">
          {t("seeker:explore.areas.title")}
        </h2>
        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          {t("seeker:explore.areas.helper")}
        </p>
        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          {location
            ? t("seeker:explore.areas.activeHint", { label: location.label })
            : t("seeker:explore.areas.setHint")}
        </p>

        {isLoading ? (
          <div
            aria-busy="true"
            className="mt-4 -mx-1 flex gap-2 px-1 py-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5"
            role="status"
          >
            <span className="sr-only">{t("common:loading")}</span>
            {[0, 1, 2, 3, 4].map((item) => (
              <Skeleton className="h-16 min-w-[10rem] rounded-xl sm:min-w-0" key={item} />
            ))}
          </div>
        ) : error ? (
          <div className="mt-4">
            <ErrorState
              action={{ label: t("seeker:states.retry"), onClick: () => void refetch() }}
              dismissLabel={t("common:dismiss")}
              message={t("seeker:explore.areas.error")}
              onDismiss={() => void refetch()}
              title={t("seeker:explore.areas.errorTitle")}
            />
          </div>
        ) : (
          <ul className="mt-4 -mx-1 flex snap-x gap-2 overflow-x-auto px-1 py-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-2 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {ordered.map((item) => (
              <AreaCard
                area={item}
                isActive={item.label.trim().toLowerCase() === activeLabel}
                key={item.label}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function AreaCard({ area, isActive }: { area: ServiceArea; isActive: boolean }) {
  const { t } = useTranslation("seeker");
  const { area: areaName, city } = splitAreaLabel(area.label);
  const countLabel = t("explore.areas.providerCount", { count: area.count });

  return (
    <li className="snap-start">
      <SeekerLink
        aria-label={`${area.label}, ${countLabel}`}
        className={`flex h-full min-w-[10rem] flex-col gap-1 rounded-xl border bg-card/90 px-3.5 py-3 outline-none backdrop-blur-sm transition-colors hover:border-brand-primary/50 hover:bg-brand-soft/30 focus-visible:border-brand-primary focus-visible:ring-2 focus-visible:ring-ring sm:min-w-0 ${
          isActive ? "border-brand-primary" : "border-border"
        }`}
        to={`/seeker/search?area=${encodeURIComponent(area.label)}`}
      >
        <span className="flex items-center gap-1.5">
          <Icon
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-primary"
            icon={Location01Icon}
          />
          <span className="font-medium">{areaName}</span>
          {isActive ? (
            <span className="ms-auto rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-primary">
              {t("explore.areas.yourArea")}
            </span>
          ) : null}
        </span>
        <span className="text-xs text-muted-foreground">
          {city ? `${city} · ${countLabel}` : countLabel}
        </span>
      </SeekerLink>
    </li>
  );
}
