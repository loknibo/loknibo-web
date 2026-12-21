import type { QueryClient } from "@tanstack/react-query";

import type { AuthSession } from "@/features/auth/authorization";

export type RouterContext = {
  authSession: AuthSession | null;
  queryClient: QueryClient;
};
