import { createFileRoute } from "@tanstack/react-router";

import { GoogleCallbackPage } from "@/features/auth/pages";
import { googleCallbackSearchSchema } from "@/features/auth/route-search";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/auth/google/callback")({
  component: GoogleCallbackRoute,
  validateSearch: googleCallbackSearchSchema,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "googleCallback",
      pathname: match.pathname,
    }),
});

function GoogleCallbackRoute() {
  const { scenario } = Route.useSearch();

  return <GoogleCallbackPage scenario={scenario} />;
}
