import { createFileRoute } from "@tanstack/react-router";

import { AboutPage } from "@/features/marketing/about-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/about")({
  component: AboutPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "about",
      pathname: match.pathname,
    }),
});
