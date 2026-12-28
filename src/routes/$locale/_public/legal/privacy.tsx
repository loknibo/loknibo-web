import { createFileRoute } from "@tanstack/react-router";

import { PrivacyPage } from "@/features/legal/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/legal/privacy")({
  component: PrivacyPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "privacy",
      pathname: match.pathname,
    }),
});
