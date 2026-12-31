import { useRouter } from "@tanstack/react-router";
import { useCallback } from "react";

import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { writeAuthMethodPreference } from "../auth-method-preference";
import { resolvePostAuthPath, useReturnTo } from "../return-to";
import { authService } from "../services/mock-auth-service";
import type { AuthMethod } from "../types";

export function useAuthNavigation() {
  const locale = useLocale();
  const router = useRouter();
  const returnTo = useReturnTo();

  return useCallback(
    async (path: string) => {
      router.options.context = {
        ...router.options.context,
        authSession: authService.getStoredSession(),
      };
      await router.navigate({
        href: getLocalizedPath(resolvePostAuthPath(path, returnTo), locale),
        replace: true,
      });
    },
    [locale, returnTo, router],
  );
}

export function useCompleteAuthentication() {
  const navigateAfterAuth = useAuthNavigation();

  return useCallback(
    async (method: AuthMethod, path: string) => {
      writeAuthMethodPreference(method);
      await navigateAfterAuth(path);
    },
    [navigateAfterAuth],
  );
}

export function useLogout() {
  const locale = useLocale();
  const router = useRouter();

  return useCallback(async () => {
    await authService.logout();
    router.options.context = {
      ...router.options.context,
      authSession: authService.getStoredSession(),
    };
    await router.navigate({
      href: getLocalizedPath("/auth/login", locale),
      replace: true,
    });
  }, [locale, router]);
}
