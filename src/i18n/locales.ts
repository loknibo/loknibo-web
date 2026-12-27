export const supportedLocales = ["en", "bn"] as const;

export type Locale = (typeof supportedLocales)[number];

export const defaultLocale: Locale = "en";

export const localeConfig = {
  en: {
    code: "en",
    displayName: "English",
    nativeName: "English",
    documentLanguage: "en",
    direction: "ltr",
    prefix: "/en",
    isDefault: true,
  },
  bn: {
    code: "bn",
    displayName: "বাংলা",
    nativeName: "বাংলা",
    documentLanguage: "bn",
    direction: "ltr",
    prefix: "/bn",
    isDefault: false,
  },
} as const satisfies Record<
  Locale,
  {
    code: Locale;
    displayName: string;
    nativeName: string;
    documentLanguage: string;
    direction: "ltr" | "rtl";
    prefix: string;
    isDefault: boolean;
  }
>;

export function isSupportedLocale(value: unknown): value is Locale {
  return typeof value === "string" && supportedLocales.includes(value as Locale);
}

export function getLocalePrefix(locale: Locale) {
  return localeConfig[locale].prefix;
}

export function getAlternateLocale(locale: Locale): Locale {
  return locale === "en" ? "bn" : "en";
}
