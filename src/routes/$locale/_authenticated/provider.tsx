import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { requireProviderSession } from "@/features/auth/authorization";
import { hasCompletedProviderOnboarding } from "@/features/provider/services/mock-provider-service";
import { getLocalizedPath, stripLocalePrefix } from "@/i18n/locale-utils";

// Layout route for the provider workspace. The authenticated shell comes from
// the parent `_authenticated` layout; this route authorizes the provider
// workspace on the trusted routing boundary and gates entry on provider
// onboarding: an account that has not completed provider setup is sent to the
// onboarding flow, and a completed account is kept out of it. The real backend
// owns this gate in production; here it reads the same client store the mock
// provider service writes.
export const Route = createFileRoute("/$locale/_authenticated/provider")({
  beforeLoad: ({ context, location }) => {
    requireProviderSession(context.authSession, context.locale);

    const onboardingPath = "/provider/onboarding";
    const isOnboarding = stripLocalePrefix(location.pathname) === onboardingPath;
    const onboarded = hasCompletedProviderOnboarding();

    if (!onboarded && !isOnboarding) {
      throw redirect({
        href: getLocalizedPath(onboardingPath, context.locale),
        replace: true,
      });
    }

    if (onboarded && isOnboarding) {
      throw redirect({ href: getLocalizedPath("/provider", context.locale), replace: true });
    }
  },
  component: ProviderLayout,
});

function ProviderLayout() {
  return <Outlet />;
}
