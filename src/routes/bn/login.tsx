import { createFileRoute } from "@tanstack/react-router";

import { LoginPage } from "@/features/auth/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/bn/login")({
  component: LoginPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "login",
      pathname: match.pathname,
    }),
});
