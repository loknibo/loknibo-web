import { createFileRoute } from "@tanstack/react-router";

import { PagePlaceholder } from "@/components/common/page-placeholder";

export const Route = createFileRoute("/onboarding/")({
  component: OnboardingPage,
  head: () => ({ meta: [{ title: "Set up your account | Loknibo" }] }),
});

function OnboardingPage() {
  return (
    <PagePlaceholder
      description="Choose your initial mode, set your location, and add your phone number after signing in."
      title="Set up your account"
    />
  );
}
