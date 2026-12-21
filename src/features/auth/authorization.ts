import { redirect } from "@tanstack/react-router";

export type AccountMode = "seeker" | "provider";

export type AuthSession = Readonly<{
  user: {
    id: string;
    mode: AccountMode;
    verified: boolean;
  };
}>;

export function isAuthenticated(session: AuthSession | null): session is AuthSession {
  return session !== null;
}

export function requireAuthenticatedSession(session: AuthSession | null): AuthSession {
  if (!isAuthenticated(session)) {
    throw redirect({
      to: "/auth/login",
      search: { reason: "authentication-required" },
    });
  }

  return session;
}
