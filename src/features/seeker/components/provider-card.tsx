import { Bookmark01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { useLocale } from "@/i18n/use-locale";
import { formatTaka } from "@/utils/locale-formatters";

import { useSavedProviderIds, useToggleSavedProvider } from "../hooks/use-saved-providers";
import type { ProviderCardOffering, ProviderSummary } from "../types";

import { ProviderCover } from "./provider-cover";
import { SeekerLink } from "./seeker-link";
import { VerifiedBadge } from "./verified-badge";

const whitespacePattern = /\s+/;

function initials(name: string): string {
  return name
    .split(whitespacePattern)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatRating(rating: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(rating);
}

// The cheapest advertised offering, so the card shows an honest "From ৳X"
// across a provider's matching services. Quote-only offerings carry no price
// and are skipped; a provider with no priced offering shows "Request a quote".
function cheapestPriced(offerings: ProviderCardOffering[]): ProviderCardOffering | null {
  return offerings.reduce<ProviderCardOffering | null>((cheapest, offering) => {
    if (offering.price === null) {
      return cheapest;
    }
    if (cheapest === null || cheapest.price === null || offering.price < cheapest.price) {
      return offering;
    }
    return cheapest;
  }, null);
}

// "showcase" is the public-site presentation: no save toggle (saving needs an
// account) and a service count instead of a single headline price, since one
// provider's services are priced individually.
export function ProviderCard({
  provider,
  variant = "app",
}: {
  provider: ProviderSummary;
  variant?: "app" | "showcase";
}) {
  const { t, i18n } = useTranslation("seeker");
  const locale = useLocale();
  const { data: savedIds } = useSavedProviderIds();
  const toggleSaved = useToggleSavedProvider();

  const isSaved = savedIds?.includes(provider.id) ?? false;
  const categoryName = t(`categories.items.${provider.primaryCategorySlug}`, {
    defaultValue: provider.primaryCategorySlug,
  });
  const providerHref = `/seeker/providers/${provider.id}`;
  const serviceName = (slug: string) =>
    t(`services.items.${slug}` as "services.items.wiring", { defaultValue: slug });
  const visibleServices = provider.offerings.slice(0, 2);
  const extraServices = provider.offerings.length - visibleServices.length;
  const fromOffering = cheapestPriced(provider.offerings);

  return (
    <Card
      className="group/card relative h-full gap-0 p-0 ring-foreground/10 transition-shadow duration-150 hover:shadow-md hover:ring-brand-primary/40 has-[[data-card-link]:focus-visible]:outline-2 has-[[data-card-link]:focus-visible]:outline-offset-2 has-[[data-card-link]:focus-visible]:outline-ring"
      size="sm"
    >
      <ProviderCover categorySlug={provider.primaryCategorySlug} className="h-20" />

      {variant === "app" ? (
        <Button
          aria-label={isSaved ? t("providers.unsave") : t("providers.save")}
          aria-pressed={isSaved}
          className={cn(
            "absolute inset-e-2.5 top-2.5 z-10 bg-card/85 ring-1 ring-foreground/10 backdrop-blur-sm hover:bg-card",
            isSaved && "text-brand-primary",
          )}
          disabled={toggleSaved.isPending}
          onClick={() => toggleSaved.mutate({ providerId: provider.id, saved: !isSaved })}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Icon
            aria-hidden="true"
            className={cn(isSaved && "fill-current opacity-100")}
            icon={Bookmark01Icon}
          />
        </Button>
      ) : null}

      <div className="flex flex-1 flex-col px-4 pb-4">
        <span
          aria-hidden="true"
          className="relative -mt-7 grid size-14 shrink-0 place-items-center rounded-full bg-brand-soft text-base font-semibold text-brand-primary shadow-xs ring-4 ring-card"
        >
          {provider.avatarUrl ? (
            <img alt="" className="size-14 rounded-full object-cover" src={provider.avatarUrl} />
          ) : (
            initials(provider.name)
          )}
        </span>

        <div className="mt-2.5 flex min-w-0 items-center gap-1.5">
          <SeekerLink
            className="truncate text-base font-semibold leading-normal text-foreground underline-offset-4 outline-none after:absolute after:inset-0 after:content-[''] group-hover/card:underline"
            data-card-link=""
            to={providerHref}
          >
            {provider.name}
          </SeekerLink>
          {provider.verified ? <VerifiedBadge label={t("providers.verified")} /> : null}
        </div>

        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {categoryName}
          <span aria-hidden="true"> · </span>
          {provider.serviceAreaLabel}
        </p>

        {visibleServices.length > 0 ? (
          <ul className="mt-3 flex min-w-0 flex-nowrap items-center gap-1.5 overflow-hidden">
            {visibleServices.map((offering) => (
              <li
                className="max-w-38 truncate rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground/80"
                key={offering.id}
              >
                {serviceName(offering.serviceSlug)}
              </li>
            ))}
            {extraServices > 0 ? (
              <li className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium text-muted-foreground ring-1 ring-border">
                {t("providers.moreServices", { count: extraServices })}
              </li>
            ) : null}
          </ul>
        ) : null}

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
          <span className="flex items-center gap-1 text-sm">
            {provider.rating === null ? (
              <span className="text-xs text-muted-foreground">{t("providers.noReviews")}</span>
            ) : (
              <>
                <Icon aria-hidden="true" className="size-4 text-warning" icon={StarIcon} />
                <span className="font-medium tabular-nums">
                  {formatRating(provider.rating, i18n.language)}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  ({provider.reviewCount.toLocaleString(i18n.language)})
                </span>
              </>
            )}
          </span>
          <span className="shrink-0 text-sm">
            {variant === "showcase" ? (
              <span className="text-muted-foreground">
                {t("providers.serviceCount", { count: provider.offerings.length })}
              </span>
            ) : fromOffering === null || fromOffering.price === null ? (
              <span className="text-muted-foreground">{t("providers.quote")}</span>
            ) : (
              <>
                <span className="font-semibold tabular-nums">
                  {t("providers.from", { price: formatTaka(locale, fromOffering.price) })}
                </span>
                {fromOffering.priceUnit ? (
                  <span className="ms-1 text-xs font-normal text-muted-foreground">
                    {t(`providers.priceUnit.${fromOffering.priceUnit}`)}
                  </span>
                ) : null}
              </>
            )}
          </span>
        </div>
      </div>
    </Card>
  );
}
