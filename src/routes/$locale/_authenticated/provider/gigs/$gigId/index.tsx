import { createFileRoute } from "@tanstack/react-router";

import { GigDetailPage } from "@/features/provider/gigs/gig-detail-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/gigs/$gigId/")({
  component: GigDetailRoute,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerGigDetail",
      pathname: match.pathname,
    }),
});

function GigDetailRoute() {
  const { gigId } = Route.useParams();
  return <GigDetailPage gigId={gigId} />;
}
