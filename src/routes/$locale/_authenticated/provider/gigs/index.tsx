import { createFileRoute } from "@tanstack/react-router";

import { GigsListPage } from "@/features/provider/gigs/gigs-list-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/gigs/")({
  component: GigsListPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerGigs",
      pathname: match.pathname,
    }),
});
