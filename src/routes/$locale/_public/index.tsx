import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "@/features/home/home-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/")({
  component: HomePage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "home",
      pathname: match.pathname,
    }),
});
