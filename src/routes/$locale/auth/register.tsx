import { createFileRoute } from "@tanstack/react-router";

import { RegisterPage } from "@/features/auth/pages";
import { registerSearchSchema } from "@/features/auth/route-search";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/auth/register")({
  component: RegisterRoute,
  validateSearch: registerSearchSchema,
  head: ({ match }) =>
    createPageHead({
      canonicalPath: "/auth/register",
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "register",
      pathname: match.pathname,
    }),
});

function RegisterRoute() {
  const { method } = Route.useSearch();

  return <RegisterPage method={method} />;
}
