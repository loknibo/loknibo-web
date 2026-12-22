import { createFileRoute } from "@tanstack/react-router";

import { LoginPage } from "@/features/auth/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/bn/auth/login")({
  component: LoginPage,
  head: ({ match }) =>
    createPageHead({
      canonicalPath: "/auth/login",
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "login",
      pathname: match.pathname,
    }),
});
