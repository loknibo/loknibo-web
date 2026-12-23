import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/app-shell";

export const Route = createFileRoute("/bn/auth")({
  component: BanglaAuthLayout,
});

function BanglaAuthLayout() {
  return (
    <AppShell showFooter={false} variant="focused">
      <Outlet />
    </AppShell>
  );
}
