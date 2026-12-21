import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/_authenticated/app/seeker")({
  component: SeekerPage,
});

function SeekerPage() {
  return (
    <PagePlaceholder
      description="Manage saved workers, posted jobs, applications, and active hires from here."
      title="Service seeker workspace"
    />
  );
}
