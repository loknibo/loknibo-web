import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/bn/_authenticated/app/provider")({
  beforeLoad: () => {
    throw redirect({ href: "/bn/app/find-work" });
  },
});
