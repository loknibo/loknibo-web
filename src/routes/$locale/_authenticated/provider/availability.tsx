import { createFileRoute } from "@tanstack/react-router";

import { ProviderInProgress } from "@/features/provider/components/provider-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/availability")({
  component: () => <ProviderInProgress page="availability" />,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerAvailability",
      pathname: match.pathname,
    }),
});
