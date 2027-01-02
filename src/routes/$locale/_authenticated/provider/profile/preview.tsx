import { createFileRoute } from "@tanstack/react-router";

import { ProviderPublicPreviewPage } from "@/features/provider/public-preview-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/provider/profile/preview")({
  component: ProviderPublicPreviewPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "providerProfilePreview",
      pathname: match.pathname,
    }),
});
