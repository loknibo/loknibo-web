import { createFileRoute } from "@tanstack/react-router";

import { SeekerRequestNewPage } from "@/features/seeker/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/requests/new")({
  component: SeekerRequestNewPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerRequestNew",
      pathname: match.pathname,
    }),
});
