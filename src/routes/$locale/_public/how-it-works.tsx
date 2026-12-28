import { createFileRoute } from "@tanstack/react-router";

import { HowItWorksPage } from "@/features/marketing/how-it-works-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/how-it-works")({
  component: HowItWorksPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "howItWorks",
      pathname: match.pathname,
    }),
});
