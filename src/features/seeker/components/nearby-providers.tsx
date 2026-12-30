import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";

import { useNearbyProvidersQuery } from "../hooks/use-seeker-discovery";
import { useSeekerLocation } from "../location/seeker-location-context";

import { ProviderCard } from "./provider-card";

export function NearbyProviders() {
  const { t } = useTranslation(["seeker", "common"]);
  const { location } = useSeekerLocation();
  const { data: providers, error, isLoading, refetch } = useNearbyProvidersQuery(location);

  return (
    <section aria-labelledby="nearby-heading" className="mt-10">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight" id="nearby-heading">
          {t("seeker:providers.sectionTitle")}
        </h2>
        <LocalizedLink
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:underline"
          to="/seeker/search"
        >
          {t("seeker:providers.seeAll")}
          <Icon aria-hidden="true" className="size-4" icon={ArrowRight01Icon} />
        </LocalizedLink>
      </div>

      {isLoading ? (
        <div aria-busy="true" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="status">
          <span className="sr-only">{t("common:loading")}</span>
          {[0, 1, 2].map((item) => (
            <Skeleton className="h-36 rounded-2xl" key={item} />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          action={{ label: t("seeker:states.retry"), onClick: () => void refetch() }}
          dismissLabel={t("common:dismiss")}
          message={t("seeker:states.providersError")}
          onDismiss={() => void refetch()}
          title={t("seeker:states.providersErrorTitle")}
        />
      ) : !providers || providers.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          {t("seeker:states.providersEmpty")}
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {providers.map((provider) => (
            <li key={provider.id}>
              <ProviderCard provider={provider} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
