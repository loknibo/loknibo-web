import { createFileRoute } from "@tanstack/react-router";

import { TermsPage } from "@/features/legal/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/legal/terms")({
  component: TermsPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "terms",
      pathname: match.pathname,
    }),
});
