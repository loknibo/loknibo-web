import { createFileRoute } from "@tanstack/react-router";

import { ProviderInProgress } from "@/features/provider/components/provider-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/settings")({
  component: () => <ProviderInProgress page="settings" />,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerSettings",
      pathname: match.pathname,
    }),
});
