import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/jobs")({
  component: JobsPage,
  head: () => ({ meta: [{ title: "Find jobs | Loknibo" }] }),
});

function JobsPage() {
  return (
    <PagePlaceholder
      description="Nearby one-time and recurring jobs will appear here after the jobs API is connected."
      title="Find local jobs"
    />
  );
}
