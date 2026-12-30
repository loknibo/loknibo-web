import { StarIcon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/i18n/locales";
import { useLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/utils/locale-formatters";

import { VerifiedBadge } from "../components/verified-badge";
import { useProviderMatchesQuery } from "../hooks/use-seeker-discovery";
import type { ProviderMatch } from "../types";

const MAX_ROWS = 4;

// Shows which providers can fulfill an open request's selected services before
// it is sent. Full matches (one provider offering everything) are prioritized;
// when none exist, the request can still be sent, but the UI explains that no
// single provider covers the combination and suggests splitting it — it never
// silently drops services or splits the request automatically.
export function OpenRequestMatches({
  serviceSlugs,
  area,
}: {
  serviceSlugs: string[];
  area: string | null;
}) {
  const { t } = useTranslation("seeker");
  const locale = useLocale();
  const { data, isLoading, isError } = useProviderMatchesQuery(serviceSlugs, area);

  const serviceName = (slug: string) =>
    t(`services.items.${slug}` as "services.items.wiring", { defaultValue: slug });

  return (
    <section className="rounded-2xl border border-border p-4" aria-live="polite">
      <h3 className="text-sm font-semibold tracking-tight">{t("requestForm.matches.title")}</h3>

      {isLoading ? (
        <div className="mt-3 space-y-2" aria-busy="true">
          <Skeleton className="h-5 w-48 rounded-lg" />
          <Skeleton className="h-5 w-32 rounded-lg" />
        </div>
      ) : isError || !data ? (
        <p className="mt-2 text-sm text-muted-foreground">{t("requestForm.matches.error")}</p>
      ) : data.fullMatches.length > 0 ? (
        <div className="mt-2">
          <p className="text-sm text-foreground">
            {t("requestForm.matches.allCount", { count: data.fullMatches.length })}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{t("requestForm.matches.allHint")}</p>
          <ul className="mt-2 divide-y divide-border">
            {data.fullMatches.slice(0, MAX_ROWS).map((match) => (
              <MatchRow key={match.provider.id} locale={locale} match={match} showCovered={false} />
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-2">
          <p className="text-sm font-medium text-foreground">
            {t("requestForm.matches.noneTitle")}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {t("requestForm.matches.noneBody")}
          </p>

          {data.partialMatches.length > 0 ? (
            <div className="mt-3">
              <h4 className="text-xs font-medium text-muted-foreground">
                {t("requestForm.matches.splitTitle")}
              </h4>
              <ul className="mt-1 divide-y divide-border">
                {data.partialMatches.slice(0, MAX_ROWS).map((match) => (
                  <MatchRow
                    key={match.provider.id}
                    locale={locale}
                    match={match}
                    showCovered={true}
                  />
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">{t("requestForm.matches.none")}</p>
          )}

          {data.unmatchedServiceSlugs.length > 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              {t("requestForm.matches.unmatched", {
                services: data.unmatchedServiceSlugs.map(serviceName).join(", "),
              })}
            </p>
          ) : null}
        </div>
      )}
    </section>
  );
}

function MatchRow({
  match,
  locale,
  showCovered,
}: {
  match: ProviderMatch;
  locale: Locale;
  showCovered: boolean;
}) {
  const { t } = useTranslation("seeker");
  const { provider } = match;

  return (
    <li className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{provider.name}</span>
        {provider.verified ? <VerifiedBadge label={t("providers.verified")} /> : null}
        {provider.rating === null ? (
          <span className="ms-auto text-xs text-muted-foreground">{t("providers.noReviews")}</span>
        ) : (
          <span className="ms-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Icon aria-hidden="true" className="size-3.5 text-warning" icon={StarIcon} />
            <span className="tabular-nums">
              {formatNumber(locale, provider.rating, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
          </span>
        )}
      </div>
      {showCovered ? (
        <ul className="flex flex-wrap gap-1.5">
          {match.matchedServiceSlugs.map((slug) => (
            <li
              className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground/80"
              key={slug}
            >
              {t(`services.items.${slug}` as "services.items.wiring", { defaultValue: slug })}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
