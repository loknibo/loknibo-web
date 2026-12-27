import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/$locale/jobs")({
  component: JobsLayout,
});

function JobsLayout() {
  return <Outlet />;
}
