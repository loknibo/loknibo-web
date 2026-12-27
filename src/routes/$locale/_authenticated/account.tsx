import { createFileRoute } from "@tanstack/react-router";

import { AccountPage } from "@/features/account/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/account")({
  component: AccountPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "account",
      pathname: match.pathname,
    }),
});
