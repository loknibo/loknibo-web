import { createRouter as createTanStackRouter } from "@tanstack/react-router";

import { createI18nInstance } from "@/i18n/config";
import { createQueryClient } from "@/lib/query-client";
import type { RouterContext } from "@/lib/router-context";

import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const queryClient = createQueryClient();
  const i18n = createI18nInstance();
  const router = createTanStackRouter({
    routeTree,
    context: {
      authSession: null,
      i18n,
      locale: "en",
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
