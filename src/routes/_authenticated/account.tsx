import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/_authenticated/account")({
  component: AccountPage,
});

function AccountPage() {
  return (
    <PagePlaceholder
      description="Shared account details and current mode live here for every authenticated user."
      title="Account"
    />
  );
}
