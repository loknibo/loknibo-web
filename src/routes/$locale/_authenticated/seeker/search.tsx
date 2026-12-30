import { createFileRoute } from "@tanstack/react-router";

import { seekerSearchSchema } from "@/features/seeker/search";
import { SeekerSearchPage } from "@/features/seeker/search/seeker-search-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/search")({
  validateSearch: seekerSearchSchema,
  component: SeekerSearchPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerSearch",
      pathname: match.pathname,
    }),
});
