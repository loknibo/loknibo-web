import { createFileRoute } from "@tanstack/react-router";

import { requestNewSearchSchema } from "@/features/seeker/requests/request-form";
import { SeekerRequestNewPage } from "@/features/seeker/requests/seeker-request-new-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/requests/new")({
  validateSearch: requestNewSearchSchema,
  component: SeekerRequestNewPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerRequestNew",
      pathname: match.pathname,
    }),
});
