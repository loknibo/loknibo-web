import { createFileRoute } from "@tanstack/react-router";

import { SeekerProviderPage } from "@/features/seeker/providers/seeker-provider-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/providers/$providerId")({
  component: SeekerProviderPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerProvider",
      pathname: match.pathname,
    }),
});
