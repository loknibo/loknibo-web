import { Bookmark01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Icon } from "@/components/ui/icon";

import { ProviderCard } from "../components/provider-card";
import { ProviderCardSkeleton } from "../components/provider-card-skeleton";
import { useSavedProviders } from "../hooks/use-saved-providers";

export function SeekerSavedPage() {
  const { t } = useTranslation(["seeker", "common"]);
  const { data: providers, error, isLoading, refetch } = useSavedProviders();

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
      <h1 className="text-app-title">{t("seeker:saved.heading")}</h1>
      <p className="mt-2 text-muted-foreground">{t("seeker:saved.subtitle")}</p>

      {isLoading ? (
        <div
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          role="status"
        >
          <span className="sr-only">{t("common:loading")}</span>
          <ProviderCardSkeleton />
          <ProviderCardSkeleton />
        </div>
      ) : null}

      {error ? (
        <div className="mt-8">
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
          <Empty className="mt-8 rounded-3xl bg-muted/50 py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon icon={Bookmark01Icon} />
              </EmptyMedia>
              <EmptyTitle>{t("seeker:saved.empty.title")}</EmptyTitle>
              <EmptyDescription>{t("seeker:saved.empty.body")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <LocalizedLink
                className={buttonVariants({ size: "default" })}
                to="/seeker/categories"
              >
                {t("seeker:saved.empty.cta")}
              </LocalizedLink>
            </EmptyContent>
          </Empty>
        ) : (
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
