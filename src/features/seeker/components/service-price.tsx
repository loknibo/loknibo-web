import { useTranslation } from "react-i18next";

import type { Locale } from "@/i18n/locales";
import { formatTaka } from "@/utils/locale-formatters";

import type { PriceUnit, PricingType } from "../types";

export type ServicePricing = {
  pricingType: PricingType | null;
  price: number | null;
  priceUnit: PriceUnit | null;
};

// Renders a service's price by its explicit pricing type, consistently across
// the provider profile, the request review, and the request detail:
// - a fixed amount,
// - a "from" starting amount (never presented as a guaranteed final price),
// - a quote-required pill (never shown as free), or
// - a pending note for open-request items that have no provider, and so no
//   price, yet.
export function ServicePrice({ pricing, locale }: { pricing: ServicePricing; locale: Locale }) {
  const { t } = useTranslation("seeker");

  if (pricing.pricingType === null) {
    return (
      <span className="self-center text-end text-xs text-muted-foreground">
        {t("requests.item.pricingPending")}
      </span>
    );
  }

  if (pricing.pricingType === "quote" || pricing.price === null) {
    return (
      <span className="self-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
        {t("providers.quote")}
      </span>
    );
  }

  const amount = formatTaka(locale, pricing.price);
  return (
    <div className="shrink-0 text-end">
      <p className="font-semibold tabular-nums">
        {pricing.pricingType === "starting" ? t("providers.from", { price: amount }) : amount}
      </p>
      {pricing.priceUnit ? (
        <p className="text-xs text-muted-foreground">
          {t(`providers.priceUnit.${pricing.priceUnit}`)}
        </p>
      ) : null}
    </div>
  );
}
