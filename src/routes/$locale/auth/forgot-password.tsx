import { createFileRoute } from "@tanstack/react-router";

import { ForgotPasswordPage } from "@/features/auth/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/auth/forgot-password")({
  component: ForgotPasswordPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "forgotPassword",
      pathname: match.pathname,
    }),
});
