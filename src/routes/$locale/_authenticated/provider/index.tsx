import { createFileRoute } from "@tanstack/react-router";

import { ProviderOverviewPage } from "@/features/provider/provider-overview-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/")({
  component: ProviderOverviewPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerOverview",
      pathname: match.pathname,
    }),
});
