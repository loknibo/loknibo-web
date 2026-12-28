import { createFileRoute } from "@tanstack/react-router";

import { JobsPage } from "@/features/marketplace/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/jobs/")({
  component: JobsPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "jobs",
      pathname: match.pathname,
    }),
});
