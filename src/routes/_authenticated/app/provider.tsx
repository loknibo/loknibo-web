import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/app/provider")({
  beforeLoad: () => {
    throw redirect({ href: "/app/find-work" });
  },
});
