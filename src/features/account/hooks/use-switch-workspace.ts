import { useRouter } from "@tanstack/react-router";
import { useCallback } from "react";

import { type AccountMode, workspacePathForMode } from "@/features/auth/authorization";
import { setActiveSessionMode } from "@/features/auth/services/mock-auth-service";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

// Switches the account's active workspace and routes to it. Mirrors the auth
// navigation pattern: update the active mode through the session boundary, push
// the fresh session into the in-memory router context so the next guard sees
// it, then navigate. Account data and supported modes are untouched; switching
// into an unsupported mode is refused at the session boundary and simply
// returns the user to the same workspace.
export function useSwitchWorkspace() {
  const router = useRouter();
  const locale = useLocale();

  return useCallback(
    async (mode: AccountMode) => {
      const updated = setActiveSessionMode(mode);
      router.options.context = {
        ...router.options.context,
        authSession: updated,
      };
      await router.navigate({
        href: getLocalizedPath(workspacePathForMode(mode), locale),
        replace: true,
      });
    },
    [locale, router],
  );
}
