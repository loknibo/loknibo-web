import { createFileRoute } from "@tanstack/react-router";

import { SeekerPage } from "@/features/account/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/app/client")({
  component: SeekerPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seeker",
      pathname: match.pathname,
    }),
});
