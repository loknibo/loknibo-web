import { createFileRoute } from "@tanstack/react-router";

import { RegisterPage } from "@/features/auth/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/bn/auth/register")({
  component: RegisterPage,
  head: ({ match }) =>
    createPageHead({
      canonicalPath: "/auth/register",
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "register",
      pathname: match.pathname,
    }),
});
