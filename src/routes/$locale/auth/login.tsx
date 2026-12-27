import { createFileRoute } from "@tanstack/react-router";

import { LoginPage } from "@/features/auth/pages";
import { loginSearchSchema } from "@/features/auth/route-search";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/auth/login")({
  component: LoginRoute,
  validateSearch: loginSearchSchema,
  head: ({ match }) =>
    createPageHead({
      canonicalPath: "/auth/login",
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "login",
      pathname: match.pathname,
    }),
});

function LoginRoute() {
  const { method } = Route.useSearch();

  return <LoginPage method={method} />;
}
