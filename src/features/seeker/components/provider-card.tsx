import { Bookmark02Icon, CheckmarkBadge01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";

import { useSavedProviderIds, useToggleSavedProvider } from "../hooks/use-saved-providers";
import type { ProviderSummary } from "../types";

import { SeekerLink } from "./seeker-link";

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

export function ProviderCard({ provider }: { provider: ProviderSummary }) {
  const { t, i18n } = useTranslation("seeker");
  const { data: savedIds } = useSavedProviderIds();
  const toggleSaved = useToggleSavedProvider();

  const isSaved = savedIds?.includes(provider.id) ?? false;
  const categoryName = t(`categories.items.${provider.categorySlug}`, {
    defaultValue: provider.categorySlug,
  });
  const providerHref = `/seeker/providers/${provider.id}`;

  const handleToggleSaved = () => {
    toggleSaved.mutate({ providerId: provider.id, saved: !isSaved });
  };

  return (
    <Card className="relative gap-0 p-4" size="sm">
      <div className="flex items-start gap-3">
        <SeekerLink
          aria-label={provider.name}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-soft/50 font-semibold text-brand-primary"
          to={providerHref}
        >
          {provider.avatarUrl ? (
            <img alt="" className="size-12 rounded-full object-cover" src={provider.avatarUrl} />
          ) : (
            <span aria-hidden="true">{initials(provider.name)}</span>
          )}
        </SeekerLink>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <SeekerLink
              className="truncate font-medium text-foreground outline-none hover:underline focus-visible:underline"
              to={providerHref}
            >
              {provider.name}
            </SeekerLink>
            {provider.verified ? (
              <Icon
                aria-label={t("providers.verified")}
                className="size-4 shrink-0 text-brand-primary"
                icon={CheckmarkBadge01Icon}
                role="img"
              />
            ) : null}
          </div>
          <p className="truncate text-sm text-muted-foreground">{categoryName}</p>
          <p className="truncate text-xs text-muted-foreground">{provider.serviceAreaLabel}</p>
        </div>

        <Button
          aria-label={isSaved ? t("providers.unsave") : t("providers.save")}
          aria-pressed={isSaved}
          className={cn("shrink-0", isSaved && "text-brand-primary")}
          disabled={toggleSaved.isPending}
          onClick={handleToggleSaved}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Icon
            aria-hidden="true"
            className={cn(isSaved && "fill-current opacity-100")}
            icon={Bookmark02Icon}
          />
        </Button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-sm">
        <span className="flex items-center gap-1">
          {provider.rating === null ? (
            <span className="text-xs text-muted-foreground">{t("providers.noReviews")}</span>
          ) : (
            <>
              <Icon aria-hidden="true" className="size-4 text-warning" icon={StarIcon} />
              <span className="font-medium">{formatRating(provider.rating, i18n.language)}</span>
              <span className="text-xs text-muted-foreground">
                {t("providers.reviews", { count: provider.reviewCount })}
              </span>
            </>
          )}
        </span>
        <span className="text-sm font-medium">
          {provider.startingPrice === null ? (
            <span className="text-muted-foreground">{t("providers.quote")}</span>
          ) : (
            <>
              {t("providers.from", { price: provider.startingPrice.toLocaleString(i18n.language) })}
              {provider.priceUnit ? (
                <span className="ms-1 text-xs font-normal text-muted-foreground">
                  {t(`providers.priceUnit.${provider.priceUnit}`)}
                </span>
              ) : null}
            </>
          )}
        </span>
      </div>
    </Card>
  );
}
