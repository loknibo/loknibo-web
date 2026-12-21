import { defaultLocale, getLocalePrefix, isSupportedLocale, type Locale } from "./locales";

const localePrefixPattern = /^\/(?:bn|en)(?:\/|$)/;
const stripLocalePrefixPattern = /^\/(?:bn|en)(?=\/|$)/;
const firstPathSegmentPattern = /^\/([^/]+)/;

export function stripLocalePrefix(pathname: string) {
  let stripped = pathname || "/";

  while (localePrefixPattern.test(stripped)) {
    stripped = stripped.replace(stripLocalePrefixPattern, "") || "/";
  }

  return stripped;
}

export function getLocaleFromPathname(pathname: string): Locale {
  const locale = pathname.match(firstPathSegmentPattern)?.[1];

  return isSupportedLocale(locale) && locale !== defaultLocale ? locale : defaultLocale;
}

export function getLocalizedPath(path: string, locale: Locale) {
  const hashIndex = path.indexOf("#");
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : "";
  const pathAndSearch = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const searchIndex = pathAndSearch.indexOf("?");
  const search = searchIndex >= 0 ? pathAndSearch.slice(searchIndex) : "";
  const pathname = searchIndex >= 0 ? pathAndSearch.slice(0, searchIndex) : pathAndSearch;
  const unprefixedPath = stripLocalePrefix(pathname);
  const localizedPath =
    locale === "en"
      ? unprefixedPath
      : unprefixedPath === "/"
        ? getLocalePrefix(locale)
        : `${getLocalePrefix(locale)}${unprefixedPath}`;

  return `${localizedPath}${search}${hash}`;
}

export function getLocalizedHref(
  pathname: string,
  locale: Locale,
  options: { search?: string; hash?: string } = {},
) {
  const search = options.search
    ? `${options.search.startsWith("?") ? "" : "?"}${options.search}`
    : "";
  const hash = options.hash ? `${options.hash.startsWith("#") ? "" : "#"}${options.hash}` : "";

  return getLocalizedPath(`${pathname}${search}${hash}`, locale);
}

export function getAlternatePath(path: string, locale: Locale) {
  return getLocalizedPath(path, locale === "en" ? "bn" : "en");
}
