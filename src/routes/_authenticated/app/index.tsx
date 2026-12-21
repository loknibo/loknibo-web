import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/_authenticated/app/")({
  component: AppHomePage,
});

function AppHomePage() {
  return (
    <PagePlaceholder
      description="Switch between finding help and providing services with the same account."
      title="Your Loknibo workspace"
    />
  );
}
