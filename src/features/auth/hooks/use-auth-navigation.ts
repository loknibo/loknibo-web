import { useRouter } from "@tanstack/react-router";
import { useCallback } from "react";

import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { authService } from "../services/mock-auth-service";

export function useAuthNavigation() {
  const locale = useLocale();
  const router = useRouter();

  return useCallback(
    async (path: string) => {
      router.options.context = {
        ...router.options.context,
        authSession: authService.getStoredSession(),
      };
      await router.navigate({ href: getLocalizedPath(path, locale), replace: true });
    },
    [locale, router],
  );
}
