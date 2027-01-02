import { createFileRoute } from "@tanstack/react-router";

import { GigEditorPage } from "@/features/provider/gigs/gig-editor-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/gigs/$gigId/edit")({
  component: GigEditRoute,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerGigEdit",
      pathname: match.pathname,
    }),
});

function GigEditRoute() {
  const { gigId } = Route.useParams();
  return <GigEditorPage gigId={gigId} />;
}
