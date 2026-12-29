import { createFileRoute } from "@tanstack/react-router";

import { OnboardingPage } from "@/features/onboarding/onboarding-page";
import { onboardingSearchSchema } from "@/features/onboarding/search";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/onboarding/")({
  validateSearch: onboardingSearchSchema,
  component: OnboardingPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "onboarding",
      pathname: match.pathname,
    }),
});
