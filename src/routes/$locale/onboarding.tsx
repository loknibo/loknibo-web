import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/app-shell";
import { requireAuthenticatedSession } from "@/features/auth/authorization";
import { readReturnPath } from "@/features/auth/return-to";
import { getLocalizedPath } from "@/i18n/locale-utils";

export const Route = createFileRoute("/$locale/onboarding")({
  beforeLoad: ({ context, location }) => {
    const session = requireAuthenticatedSession(context.authSession, context.locale);

    // An account that has already finished onboarding has no setup left to do.
    if (session.user.onboarded) {
      throw redirect({
        href: getLocalizedPath(readReturnPath(location.search) ?? "/app", context.locale),
        replace: true,
      });
    }
  },
  component: OnboardingLayout,
});

function OnboardingLayout() {
  return (
    <AppShell showFooter={false} variant="focused">
      <Outlet />
    </AppShell>
  );
}
