import { createFileRoute, Outlet } from "@tanstack/react-router";

import { requireSeekerSession } from "@/features/auth/authorization";
import { SeekerLocationProvider } from "@/features/seeker/location/seeker-location-context";

// Layout route for the seeker workspace. The authenticated shell is provided by
// the parent `_authenticated` layout; this route authorizes the seeker
// workspace on the trusted routing boundary and provides the shared service
// location to every seeker page.
export const Route = createFileRoute("/$locale/_authenticated/seeker")({
  beforeLoad: ({ context }) => {
    requireSeekerSession(context.authSession, context.locale);
  },
  component: SeekerLayout,
});

function SeekerLayout() {
  return (
    <SeekerLocationProvider>
      <Outlet />
    </SeekerLocationProvider>
  );
}
