import { createFileRoute } from "@tanstack/react-router";

import { SeekerCategoriesPage } from "@/features/seeker/categories/seeker-categories-page";
import { createPageHead } from "@/i18n/seo";

export const Route = createFileRoute("/$locale/_authenticated/seeker/categories/")({
  component: SeekerCategoriesPage,
  head: ({ match }) =>
    createPageHead({
      i18n: match.context.i18n,
      locale: match.context.locale,
      page: "seekerCategories",
      pathname: match.pathname,
    }),
});
