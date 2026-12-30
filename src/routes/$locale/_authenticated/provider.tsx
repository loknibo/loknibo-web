import { createFileRoute } from "@tanstack/react-router";

import { requireProviderSession } from "@/features/auth/authorization";
import { ProviderComingSoonPage } from "@/features/provider/provider-coming-soon";
import { createPageHead } from "@/i18n/seo";

// The provider workspace namespace is reserved for a future milestone. It is
// guarded like any other workspace and renders an honest coming-soon state
// instead of a fabricated dashboard.
export const Route = createFileRoute("/$locale/_authenticated/provider")({
  beforeLoad: ({ context }) => {
    requireProviderSession(context.authSession, context.locale);
  },
  component: ProviderComingSoonPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "provider",
      pathname: match.pathname,
    }),
});
