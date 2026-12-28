import { getBrowserStorage } from "@/lib/browser-storage";

import { defaultLocale, isSupportedLocale, type Locale } from "./locales";

export const localeStorageKey = "loknibo-locale";

export function readLocalePreference(): Locale {
  const storage = getBrowserStorage();

  if (!storage) {
    return defaultLocale;
  }

  try {
    const storedLocale = storage.getItem(localeStorageKey);

    if (isSupportedLocale(storedLocale)) {
      return storedLocale;
    }

    storage.setItem(localeStorageKey, defaultLocale);
  } catch {
    return defaultLocale;
  }

  return defaultLocale;
}

export function writeLocalePreference(locale: Locale) {
  const storage = getBrowserStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(localeStorageKey, locale);
  } catch {
    // Language still works for the current navigation when storage is unavailable.
  }
}
