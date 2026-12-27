import { createFileRoute } from "@tanstack/react-router";

import { SettingsPage } from "@/features/account/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/settings")({
  component: SettingsPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "settings",
      pathname: match.pathname,
    }),
});
