import { createFileRoute } from "@tanstack/react-router";

import { WorkersPage } from "@/features/marketplace/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/workers")({
  component: WorkersPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "workers",
      pathname: match.pathname,
    }),
});
