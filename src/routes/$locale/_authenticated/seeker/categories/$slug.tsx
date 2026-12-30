import { createFileRoute } from "@tanstack/react-router";

import { SeekerCategoryPage } from "@/features/seeker/categories/seeker-category-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/categories/$slug")({
  component: SeekerCategoryPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerCategories",
      pathname: match.pathname,
    }),
});
