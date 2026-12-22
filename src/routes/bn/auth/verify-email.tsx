import { createFileRoute } from "@tanstack/react-router";

import { VerifyEmailPage } from "@/features/auth/pages";
import { verifyEmailSearchSchema } from "@/features/auth/route-search";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/bn/auth/verify-email")({
  component: VerifyEmailRoute,
  validateSearch: verifyEmailSearchSchema,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "verifyEmail",
      pathname: match.pathname,
    }),
});

function VerifyEmailRoute() {
  const search = Route.useSearch();

  return <VerifyEmailPage email={search.email} token={search.token} />;
}
