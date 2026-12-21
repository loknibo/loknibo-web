import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/legal/privacy")({
  component: PrivacyPage,
  head: () => ({ meta: [{ title: "Privacy | Loknibo" }] }),
});

function PrivacyPage() {
  return (
    <PagePlaceholder
      description="The final privacy notice will be published before production launch."
      title="Privacy"
    />
  );
}
