import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/auth/register")({
  component: RegisterPage,
  head: () => ({ meta: [{ title: "Create an account | Loknibo" }] }),
});

function RegisterPage() {
  return (
    <PagePlaceholder
      description="Email registration, verification, and Google sign-up will connect to the trusted authentication backend."
      title="Create your Loknibo account"
    />
  );
}
