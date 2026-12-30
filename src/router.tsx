import { createRouter as createTanStackRouter } from "@tanstack/react-router";

import { createI18nInstance } from "@/i18n/config";
import { readLocalePreference } from "@/i18n/locale-preference";
import { getLocaleFromPathname } from "@/i18n/locale-utils";
import { createQueryClient } from "@/lib/query-client";
import type { RouterContext } from "@/lib/router-context";
import { parseSearch, stringifySearch } from "@/lib/search-params";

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
    // Encode array params (e.g. the search page's `category`) as repeated keys
    // for readable, shareable URLs; scalars keep TanStack's default behavior.
    parseSearch,
    stringifySearch,
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
    routerContext: RouterContext;
  }
}
