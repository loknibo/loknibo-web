import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/app/seeker")({
  beforeLoad: () => {
    throw redirect({ href: "/app/client" });
  },
});
