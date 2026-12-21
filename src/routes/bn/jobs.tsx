import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/bn/jobs")({
  component: BanglaJobsLayout,
});

function BanglaJobsLayout() {
  return <Outlet />;
}
