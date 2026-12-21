import { useTranslation } from "react-i18next";

import { defaultLocale, isSupportedLocale } from "./locales";

export function useLocale() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;

  return isSupportedLocale(language) ? language : defaultLocale;
}
