import { createFileRoute } from "@tanstack/react-router";

import { SeekerRequestDetailsPage } from "@/features/seeker/requests/seeker-request-detail-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/requests/$requestId")({
  component: SeekerRequestDetailsPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerRequestDetails",
      pathname: match.pathname,
    }),
});
