import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/auth/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: "Sign in | Loknibo" }] }),
});

function LoginPage() {
  return (
    <PagePlaceholder
      description="Google and email sign-in will be connected here after the authentication backend contract is available."
      title="Sign in to Loknibo"
    />
  );
}
