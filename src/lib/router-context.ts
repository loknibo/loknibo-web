import type { QueryClient } from "@tanstack/react-query";

import type { i18n } from "i18next";

import type { AuthSession } from "@/features/auth/authorization";
import type { Locale } from "@/i18n/locales";

export type RouterContext = {
  authSession: AuthSession | null;
  i18n: i18n;
  locale: Locale;
  queryClient: QueryClient;
};
