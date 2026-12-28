import { createFileRoute } from "@tanstack/react-router";

import { DiscoverPage } from "@/features/marketing/discover-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/discover")({
  component: DiscoverPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "discover",
      pathname: match.pathname,
    }),
});
