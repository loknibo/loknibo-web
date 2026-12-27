import { createFileRoute } from "@tanstack/react-router";

import { VerifyPage } from "@/features/auth/pages";
import { verifySearchSchema } from "@/features/auth/route-search";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/auth/verify")({
  component: VerifyRoute,
  validateSearch: verifySearchSchema,
  head: ({ match }) =>
    createPageHead({
      canonicalPath: "/auth/verify",
      i18n: match.context.i18n,
      locale: match.context.locale,
      page:
        match.search.method === "phone"
          ? match.search.purpose === "login"
            ? "verifyPhoneLogin"
            : "verifyPhone"
          : match.search.purpose === "login"
            ? "verifyEmailLogin"
            : "verifyEmail",
      pathname: match.pathname,
    }),
});

function VerifyRoute() {
  const { method, purpose } = Route.useSearch();

  return <VerifyPage method={method} purpose={purpose} />;
}
