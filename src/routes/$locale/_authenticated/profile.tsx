import { createFileRoute } from "@tanstack/react-router";

import { ProfilePage } from "@/features/profile/profile-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/profile")({
  component: ProfilePage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "profile",
      pathname: match.pathname,
    }),
});
