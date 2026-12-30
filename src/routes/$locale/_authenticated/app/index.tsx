import { createFileRoute, redirect } from "@tanstack/react-router";

import { requireAuthenticatedSession, workspacePathForMode } from "@/features/auth/authorization";
import { getLocalizedPath } from "@/i18n/locale-utils";

// `/app` is the historical post-authentication entry point (auth and onboarding
// still redirect here). It now forwards to the workspace for the account's
// active mode so seekers land on `/seeker` and providers on `/provider`.
export const Route = createFileRoute("/$locale/_authenticated/app/")({
  beforeLoad: ({ context }) => {
    const session = requireAuthenticatedSession(context.authSession, context.locale);
    throw redirect({
      href: getLocalizedPath(workspacePathForMode(session.user.mode), context.locale),
      replace: true,
    });
  },
});
