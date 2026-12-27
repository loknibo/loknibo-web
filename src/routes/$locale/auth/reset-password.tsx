import { createFileRoute } from "@tanstack/react-router";

import { ResetPasswordPage } from "@/features/auth/pages";
import { resetPasswordSearchSchema } from "@/features/auth/route-search";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/auth/reset-password")({
  component: ResetPasswordRoute,
  validateSearch: resetPasswordSearchSchema,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "resetPassword",
      pathname: match.pathname,
    }),
});

function ResetPasswordRoute() {
  const { token } = Route.useSearch();

  return <ResetPasswordPage token={token} />;
}
