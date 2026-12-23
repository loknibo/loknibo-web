import { useSyncExternalStore } from "react";

import { z } from "zod";

import { getBrowserStorage } from "@/lib/browser-storage";

import type { AuthMethod } from "./types";

export const authMethodPreferenceStorageKey = "loknibo:last-auth-method";
const authMethodPreferenceChangeEvent = "loknibo:auth-method-preference-change";
export const authMethodSchema = z.enum(["phone", "email", "google"]);
export const credentialAuthMethodSchema = z.enum(["phone", "email"]);

export function readAuthMethodPreference(storage: Storage | null = getBrowserStorage()) {
  if (!storage) {
    return null;
  }

  try {
    const rawValue = storage.getItem(authMethodPreferenceStorageKey);

    if (rawValue === null) {
      return null;
    }

    const result = authMethodSchema.safeParse(rawValue);

    if (result.success) {
      return result.data;
    }

    storage.removeItem(authMethodPreferenceStorageKey);
    return null;
  } catch {
    return null;
  }
}

export function writeAuthMethodPreference(
  method: AuthMethod,
  storage: Storage | null = getBrowserStorage(),
) {
  try {
    storage?.setItem(authMethodPreferenceStorageKey, method);
    if (storage && typeof window !== "undefined") {
      window.dispatchEvent(new Event(authMethodPreferenceChangeEvent));
    }
  } catch {
    // A preference failure must never prevent a successful authentication flow.
  }
}

function subscribeToAuthMethodPreference(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  window.addEventListener(authMethodPreferenceChangeEvent, onStoreChange);
  return () => window.removeEventListener(authMethodPreferenceChangeEvent, onStoreChange);
}

export function useAuthMethodPreference() {
  return useSyncExternalStore(
    subscribeToAuthMethodPreference,
    () => readAuthMethodPreference(),
    () => undefined,
  );
}

export function resolvePrimaryLoginMethod(
  searchMethod: AuthMethod | undefined,
  preference: AuthMethod | null | undefined,
): AuthMethod | undefined {
  return searchMethod ?? (preference === undefined ? undefined : (preference ?? "phone"));
}
