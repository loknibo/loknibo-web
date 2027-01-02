import { useCallback } from "react";

import { useTranslation } from "react-i18next";

import { useLocale } from "@/i18n/use-locale";
import { formatTaka } from "@/utils/locale-formatters";

import type { ProviderGig } from "./types";
import { gigStartingPrice, isPricedModel } from "./types";

// A single source for a gig's summary price label, shared by the list card and
// the detail view so the "From …" / "Price on quotation" wording stays
// consistent. A fixed single price shows the exact amount; any model with a
// range (starting, hourly, options) shows a "from" amount; quote/negotiable
// models carry no advertised amount.
export function useGigPriceLabel() {
  const { t } = useTranslation("provider");
  const locale = useLocale();

  return useCallback(
    (gig: Pick<ProviderGig, "pricingModel" | "price" | "variants">): string => {
      if (!isPricedModel(gig.pricingModel)) {
        return t("gigs.card.noPrice");
      }

      const starting = gigStartingPrice(gig);
      if (starting === null) {
        return t("gigs.card.noPrice");
      }

      const amount = formatTaka(locale, starting);
      const isExact = gig.pricingModel === "fixed" && gig.variants.length === 0;
      return isExact ? amount : t("gigs.card.from", { price: amount });
    },
    [locale, t],
  );
}
