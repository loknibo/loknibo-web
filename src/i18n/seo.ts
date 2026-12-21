import type { i18n as I18nInstance } from "i18next";

import { getLocalizedPath } from "./locale-utils";
import type { Locale } from "./locales";
import { type PageTranslationKey, pageTranslationKeys } from "./page-translations";

const siteUrl = "https://loknibo.com";

type PageHeadOptions = {
  canonicalPath?: string;
  i18n: I18nInstance;
  locale: Locale;
  page: PageTranslationKey;
  pathname: string;
  titleValues?: Record<string, string>;
};

export function createPageHead({
  canonicalPath,
  i18n,
  locale,
  page,
  pathname,
  titleValues,
}: PageHeadOptions) {
  const keys = pageTranslationKeys[page];
  const title = i18n.t(keys.title, { lng: locale, ...titleValues });
  const description = i18n.t(keys.description, { lng: locale, ...titleValues });
  const pagePath = canonicalPath ?? pathname;
  const canonical = `${siteUrl}${getLocalizedPath(pagePath, locale)}`;
  const english = `${siteUrl}${getLocalizedPath(pagePath, "en")}`;
  const bangla = `${siteUrl}${getLocalizedPath(pagePath, "bn")}`;

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "canonical", href: canonical },
      { rel: "alternate", hrefLang: "en", href: english },
      { rel: "alternate", hrefLang: "bn", href: bangla },
      { rel: "alternate", hrefLang: "x-default", href: english },
    ],
  };
}
