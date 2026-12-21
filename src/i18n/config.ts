import { createInstance, type i18n } from "i18next";

import type { Locale } from "./locales";
import { resources } from "./resources";

export function createI18nInstance(locale: Locale = "en"): i18n {
  const instance = createInstance();

  void instance.init({
    fallbackLng: "en",
    fallbackNS: "common",
    initAsync: false,
    lng: locale,
    defaultNS: "common",
    ns: Object.keys(resources.en),
    resources,
    returnNull: false,
    supportedLngs: ["en", "bn"],
  });

  return instance;
}
