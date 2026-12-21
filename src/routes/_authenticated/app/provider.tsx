import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/_authenticated/app/provider")({
  component: ProviderPage,
});

function ProviderPage() {
  return (
    <PagePlaceholder
      description="Manage availability, service areas, proposals, jobs, and reviews from here."
      title="Service provider workspace"
    />
  );
}
