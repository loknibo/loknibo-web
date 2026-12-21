import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/bn")({
  component: BanglaLayout,
});

function BanglaLayout() {
  return <Outlet />;
}
