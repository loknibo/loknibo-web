import { createFileRoute, Outlet } from "@tanstack/react-router";

import { requireAuthenticatedSession } from "@/features/auth/authorization";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context }) => {
    requireAuthenticatedSession(context.authSession);
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return <Outlet />;
}
