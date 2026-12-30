import { createFileRoute } from "@tanstack/react-router";

import { requireSeekerSession } from "@/features/auth/authorization";

// Layout route for the seeker workspace. The authenticated shell is provided by
// the parent `_authenticated` layout; this route only authorizes the seeker
// workspace on the trusted routing boundary and renders its children.
export const Route = createFileRoute("/$locale/_authenticated/seeker")({
  beforeLoad: ({ context }) => {
    requireSeekerSession(context.authSession, context.locale);
  },
});
