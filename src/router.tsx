import { createRouter as createTanStackRouter } from "@tanstack/react-router";

import { createQueryClient } from "@/lib/query-client";
import type { RouterContext } from "@/lib/router-context";

import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const queryClient = createQueryClient();
  const router = createTanStackRouter({
    routeTree,
    context: {
      authSession: null,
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
