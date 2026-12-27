import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/app-shell";

export const Route = createFileRoute("/$locale/auth")({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <AppShell showFooter={false} variant="focused">
      <Outlet />
    </AppShell>
  );
}
