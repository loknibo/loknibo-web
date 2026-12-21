import { createFileRoute } from "@tanstack/react-router";

import { JobDetailsPage } from "@/features/marketplace/pages";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/bn/jobs/$jobId")({
  component: BanglaJobDetailsRoutePage,
  head: ({ match, params }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "jobDetails",
      pathname: match.pathname,
      titleValues: { jobId: params.jobId },
    }),
});

function BanglaJobDetailsRoutePage() {
  const { jobId } = Route.useParams();

  return <JobDetailsPage jobId={jobId} />;
}
