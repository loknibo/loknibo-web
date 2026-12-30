import { createFileRoute } from "@tanstack/react-router";

import { SeekerSearchPage } from "@/features/seeker/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/search")({
  component: SeekerSearchPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerSearch",
      pathname: match.pathname,
    }),
});
