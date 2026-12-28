import { createFileRoute } from "@tanstack/react-router";

import { ForProfessionalsPage } from "@/features/marketing/for-professionals-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/for-professionals")({
  component: ForProfessionalsPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "forProfessionals",
      pathname: match.pathname,
    }),
});
