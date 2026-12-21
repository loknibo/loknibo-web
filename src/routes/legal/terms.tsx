import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/legal/terms")({
  component: TermsPage,
  head: () => ({ meta: [{ title: "Terms | Loknibo" }] }),
});

function TermsPage() {
  return (
    <PagePlaceholder
      description="The final terms of service will be published before production launch."
      title="Terms"
    />
  );
}
