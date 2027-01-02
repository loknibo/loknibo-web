import { createFileRoute } from "@tanstack/react-router";

import { ProviderOnboardingPage } from "@/features/provider/provider-onboarding-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/onboarding")({
  component: ProviderOnboardingPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerOnboarding",
      pathname: match.pathname,
    }),
});
