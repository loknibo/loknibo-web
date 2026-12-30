import { createFileRoute } from "@tanstack/react-router";

import { SeekerRequestsPage } from "@/features/seeker/requests/seeker-requests-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/requests/")({
  component: SeekerRequestsPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerRequests",
      pathname: match.pathname,
    }),
});
