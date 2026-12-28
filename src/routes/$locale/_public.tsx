import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/app-shell";

export const Route = createFileRoute("/$locale/_public")({
  component: PublicLayout,
});

function PublicLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
