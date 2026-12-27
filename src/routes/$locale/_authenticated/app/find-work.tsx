import { createFileRoute } from "@tanstack/react-router";

import { ProviderPage } from "@/features/account/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/app/find-work")({
  component: ProviderPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "provider",
      pathname: match.pathname,
    }),
});
