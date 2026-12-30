import { createFileRoute } from "@tanstack/react-router";

import { SeekerHomePage } from "@/features/seeker/home/seeker-home-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/")({
  component: SeekerHomePage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerHome",
      pathname: match.pathname,
    }),
});
