import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { ProviderCard } from "../components/provider-card";
import { useSavedProviders } from "../hooks/use-saved-providers";

export function SeekerSavedPage() {
  const { t } = useTranslation(["seeker", "common"]);
  const { data: providers, error, isLoading, refetch } = useSavedProviders();

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-semibold tracking-tight">{t("seeker:saved.heading")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("seeker:saved.subtitle")}</p>

      {isLoading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2" aria-busy="true" role="status">
          <span className="sr-only">{t("common:loading")}</span>
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      ) : null}

      {error ? (
        <div className="mt-6">
          <ErrorState
            action={{ label: t("seeker:saved.retry"), onClick: () => void refetch() }}
            dismissLabel={t("common:dismiss")}
            message={t("seeker:saved.error")}
            onDismiss={() => void refetch()}
            title={t("seeker:saved.errorTitle")}
          />
        </div>
      ) : null}

      {providers && !error ? (
        providers.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
            <h2 className="text-lg font-semibold tracking-tight">
              {t("seeker:saved.empty.title")}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              {t("seeker:saved.empty.body")}
            </p>
            <Button
              className="mt-5"
              render={<LocalizedLink to="/seeker/categories" />}
              variant="outline"
            >
              {t("seeker:saved.empty.cta")}
            </Button>
          </div>
        ) : (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {providers.map((provider) => (
              <li key={provider.id}>
                <ProviderCard provider={provider} />
              </li>
            ))}
          </ul>
        )
      ) : null}
    </div>
  );
}
