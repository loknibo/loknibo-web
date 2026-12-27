import { createFileRoute } from "@tanstack/react-router";

import { AppHomePage } from "@/features/account/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/app/")({
  component: AppHomePage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "workspace",
      pathname: match.pathname,
    }),
});
