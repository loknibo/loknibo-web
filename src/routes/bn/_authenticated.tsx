import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AuthenticatedAppShell } from "@/features/account/components/authenticated-app-shell";
import { requireAuthenticatedSession } from "@/features/auth/authorization";

export const Route = createFileRoute("/bn/_authenticated")({
  beforeLoad: ({ context }) => {
    requireAuthenticatedSession(context.authSession, context.locale);
  },
  component: BanglaAuthenticatedLayout,
});

function BanglaAuthenticatedLayout() {
  return (
    <AuthenticatedAppShell>
      <Outlet />
    </AuthenticatedAppShell>
  );
}
