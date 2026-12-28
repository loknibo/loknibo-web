import { createFileRoute } from "@tanstack/react-router";

import { JobDetailsPage } from "@/features/marketplace/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_public/jobs/$jobId")({
  component: JobDetailsRoutePage,
  head: ({ match, params }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "jobDetails",
      pathname: match.pathname,
      titleValues: { jobId: params.jobId },
    }),
});

function JobDetailsRoutePage() {
  const { jobId } = Route.useParams();

  return <JobDetailsPage jobId={jobId} />;
}
