import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/bn/_authenticated/app/seeker")({
  beforeLoad: () => {
    throw redirect({ href: "/bn/app/client" });
  },
});
