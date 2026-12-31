import { redirect } from "@tanstack/react-router";

import { getLocalizedPath } from "@/i18n/locale-utils";
import type { Locale } from "@/i18n/locales";

import { parseReturnPath, withReturnTo } from "./return-to";

export type AccountMode = "seeker" | "provider";

export type AuthSession = Readonly<{
  user: {
    id: string;
    // The workspace the account is currently operating in. One account can
    // support several modes (`modes`); `mode` is whichever one is active now.
    mode: AccountMode;
    // The modes this account is eligible to use. Optional for forward
    // compatibility: sessions persisted before this field existed fall back to
    // `[mode]` via `getSupportedModes`. Active mode and supported modes are
    // deliberately distinct concepts and must not be collapsed.
    modes?: readonly AccountMode[];
    verified: boolean;
    onboarded: boolean;
  };
}>;

export function isAuthenticated(session: AuthSession | null): session is AuthSession {
  return session !== null;
}

// The modes an account may switch between. Always includes the active mode, so
// a user is never stranded without access to the workspace they are in.
export function getSupportedModes(session: AuthSession): AccountMode[] {
  const declared = session.user.modes;
  const modes = declared && declared.length > 0 ? [...declared] : [session.user.mode];

  return modes.includes(session.user.mode) ? modes : [session.user.mode, ...modes];
}

export function hasModeAccess(session: AuthSession, mode: AccountMode): boolean {
  return getSupportedModes(session).includes(mode);
}

// The home route for a given workspace. Centralized so guards, redirects, and
// navigation stay in step as mode-specific routes are added.
export function workspacePathForMode(mode: AccountMode): "/seeker" | "/provider" {
  return mode === "seeker" ? "/seeker" : "/provider";
}

// `attemptedHref` is the URL that was refused. It rides along to sign-in so the
// visitor comes back to it (and keeps its query, e.g. search terms) afterwards.
export function requireAuthenticatedSession(
  session: AuthSession | null,
  locale: Locale = "en",
  attemptedHref?: string,
): AuthSession {
  if (!isAuthenticated(session)) {
    throw redirect({
      href: getLocalizedPath(
        withReturnTo("/auth/login?reason=authentication-required", parseReturnPath(attemptedHref)),
        locale,
      ),
    });
  }

  return session;
}

// Authorizes a request for a specific workspace on the trusted routing
// boundary. An unauthenticated or not-yet-onboarded account is sent to the
// matching flow; an authenticated account whose active mode is a different
// workspace is sent to that workspace, so a URL cannot bypass the active mode.
function requireWorkspaceSession(
  session: AuthSession | null,
  mode: AccountMode,
  locale: Locale,
): AuthSession {
  const authenticated = requireAuthenticatedSession(session, locale);

  if (!authenticated.user.onboarded) {
    throw redirect({ href: getLocalizedPath("/onboarding", locale), replace: true });
  }

  if (authenticated.user.mode !== mode) {
    throw redirect({
      href: getLocalizedPath(workspacePathForMode(authenticated.user.mode), locale),
      replace: true,
    });
  }

  return authenticated;
}

export function requireSeekerSession(
  session: AuthSession | null,
  locale: Locale = "en",
): AuthSession {
  return requireWorkspaceSession(session, "seeker", locale);
}

export function requireProviderSession(
  session: AuthSession | null,
  locale: Locale = "en",
): AuthSession {
  return requireWorkspaceSession(session, "provider", locale);
}
