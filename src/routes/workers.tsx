import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/workers")({
  component: WorkersPage,
  head: () => ({ meta: [{ title: "Find workers | Loknibo" }] }),
});

function WorkersPage() {
  return (
    <PagePlaceholder
      description="Location-aware worker discovery will appear here when the backend API contract is connected."
      title="Find local workers"
    />
  );
}
