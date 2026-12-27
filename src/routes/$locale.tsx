import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";

import { isSupportedLocale } from "@/i18n/locales";

export const Route = createFileRoute("/$locale")({
  beforeLoad: ({ params }) => {
    if (!isSupportedLocale(params.locale)) {
      throw notFound();
    }

    return { locale: params.locale };
  },
  component: LocaleLayout,
});

function LocaleLayout() {
  return <Outlet />;
}
