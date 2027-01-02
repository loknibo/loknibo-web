import { createFileRoute } from "@tanstack/react-router";

import { ProviderInProgress } from "@/features/provider/components/provider-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/jobs")({
  component: () => <ProviderInProgress page="jobs" />,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerJobs",
      pathname: match.pathname,
    }),
});
