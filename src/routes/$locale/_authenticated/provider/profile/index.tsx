import { createFileRoute } from "@tanstack/react-router";

import { ProviderProfilePage } from "@/features/provider/provider-profile-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/profile/")({
  component: ProviderProfilePage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerProfile",
      pathname: match.pathname,
    }),
});
