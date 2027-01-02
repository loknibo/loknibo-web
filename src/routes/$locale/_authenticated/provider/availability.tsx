import { createFileRoute } from "@tanstack/react-router";

import { AvailabilityPage } from "@/features/provider/availability/availability-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/availability")({
  component: AvailabilityPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerAvailability",
      pathname: match.pathname,
    }),
});
