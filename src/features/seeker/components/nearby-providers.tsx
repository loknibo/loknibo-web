import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { SeeAllLink } from "@/components/common/see-all-link";

import { useNearbyProvidersQuery } from "../hooks/use-seeker-discovery";
import { useSeekerLocation } from "../location/seeker-location-context";

import { ProviderCard } from "./provider-card";
import { ProviderCardSkeleton } from "./provider-card-skeleton";

export function NearbyProviders() {
  const { t } = useTranslation(["seeker", "common"]);
  const { location } = useSeekerLocation();
  const { data: providers, error, isLoading, refetch } = useNearbyProvidersQuery(location);

  return (
    <section aria-labelledby="nearby-heading" className="mt-14">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-app-section" id="nearby-heading">
          {t("seeker:providers.sectionTitle")}
        </h2>
        <SeeAllLink to="/seeker/search">{t("seeker:providers.seeAll")}</SeeAllLink>
      </div>

      {isLoading ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="status"
        >
          <span className="sr-only">{t("common:loading")}</span>
          {[0, 1, 2].map((item) => (
            <ProviderCardSkeleton key={item} />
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
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
