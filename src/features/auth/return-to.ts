import { useRouterState } from "@tanstack/react-router";

import { stripLocalePrefix } from "@/i18n/locale-utils";

export const RETURN_TO_PARAM = "redirect";

const PARSE_ORIGIN = "https://loknibo.invalid";
const authFlowPathPattern = /^\/(?:auth|onboarding)(?:\/|$)/;

// The return path is user-controlled (it travels in the URL), so only an
// in-app, same-origin path is accepted; anything else would be an open
// redirect. The locale prefix is dropped so the destination follows the
// locale the user ends up in. Auth and onboarding paths are refused because
// returning into them would loop.
export function parseReturnPath(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("/") || value.includes("\\")) {
    return undefined;
  }

  let url: URL;
  try {
    url = new URL(value, PARSE_ORIGIN);
  } catch {
    return undefined;
  }

  if (url.origin !== PARSE_ORIGIN) {
    return undefined;
  }

  const pathname = stripLocalePrefix(url.pathname);
  if (authFlowPathPattern.test(pathname)) {
    return undefined;
  }

  return `${pathname}${url.search}${url.hash}`;
}

export function readReturnPath(search: unknown): string | undefined {
  if (typeof search !== "object" || search === null || !(RETURN_TO_PARAM in search)) {
    return undefined;
  }

  return parseReturnPath(search[RETURN_TO_PARAM]);
}

export function withReturnTo(path: string, returnTo: string | undefined): string {
  if (!returnTo) {
    return path;
  }

  const hashIndex = path.indexOf("#");
  const base = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : "";
  const separator = base.includes("?") ? "&" : "?";

  return `${base}${separator}${RETURN_TO_PARAM}=${encodeURIComponent(returnTo)}${hash}`;
}

// Where to go once authentication (or onboarding) finishes. The default app
// entry is swapped for the saved destination; onboarding keeps carrying it so
// a new account still lands where it started.
export function resolvePostAuthPath(path: string, returnTo: string | undefined): string {
  if (!returnTo) {
    return path;
  }

  if (path === "/app") {
    return returnTo;
  }

  if (path === "/onboarding") {
    return withReturnTo(path, returnTo);
  }

  return path;
}

export function useReturnTo(): string | undefined {
  return useRouterState({ select: (state) => readReturnPath(state.location.search) });
}

export function useReturnToSearch(): Record<string, string> | undefined {
  const returnTo = useReturnTo();

  return returnTo ? { [RETURN_TO_PARAM]: returnTo } : undefined;
}
