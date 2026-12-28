import { createRouter as createTanStackRouter } from "@tanstack/react-router";

import { createI18nInstance } from "@/i18n/config";
import { readLocalePreference } from "@/i18n/locale-preference";
import { getLocaleFromPathname } from "@/i18n/locale-utils";
import { createQueryClient } from "@/lib/query-client";
import type { RouterContext } from "@/lib/router-context";

import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const queryClient = createQueryClient();
  const locale =
    typeof window === "undefined"
      ? "en"
      : getLocaleFromPathname(window.location.pathname, readLocalePreference());
  const i18n = createI18nInstance(locale);
  const router = createTanStackRouter({
    routeTree,
    context: {
      authSession: null,
      i18n,
      locale,
      queryClient,
    } satisfies RouterContext,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
    routerContext: RouterContext;
  }
}
