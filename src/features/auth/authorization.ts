import { redirect } from "@tanstack/react-router";

import { getLocalizedPath } from "@/i18n/locale-utils";
import type { Locale } from "@/i18n/locales";

export type AccountMode = "seeker" | "provider";

export type AuthSession = Readonly<{
  user: {
    id: string;
    mode: AccountMode;
    verified: boolean;
    onboarded: boolean;
  };
}>;

export function isAuthenticated(session: AuthSession | null): session is AuthSession {
  return session !== null;
}

export function requireAuthenticatedSession(
  session: AuthSession | null,
  locale: Locale = "en",
): AuthSession {
  if (!isAuthenticated(session)) {
    throw redirect({
      href: getLocalizedPath("/auth/login?reason=authentication-required", locale),
    });
  }

  return session;
}
