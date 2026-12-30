import { createFileRoute } from "@tanstack/react-router";

import { SeekerSavedPage } from "@/features/seeker/saved/seeker-saved-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/saved")({
  component: SeekerSavedPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerSaved",
      pathname: match.pathname,
    }),
});
