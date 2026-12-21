import { createFileRoute, Outlet } from "@tanstack/react-router";

import { requireAuthenticatedSession } from "@/features/auth/authorization";

export const Route = createFileRoute("/bn/_authenticated")({
  beforeLoad: ({ context }) => {
    requireAuthenticatedSession(context.authSession, context.locale);
  },
  component: BanglaAuthenticatedLayout,
});

function BanglaAuthenticatedLayout() {
  return <Outlet />;
}
