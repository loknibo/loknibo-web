import { useRouter } from "@tanstack/react-router";
import type { ComponentProps, MouseEvent } from "react";

import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";
import type { FileRouteTypes } from "@/routeTree.gen";

type WithoutLocalePrefix<T> = T extends "/$locale"
  ? "/"
  : T extends `/$locale/${infer Path}`
    ? `/${Path}`
    : never;
type WithoutTrailingSlash<T> = T extends "/" ? T : T extends `${infer Path}/` ? Path : T;
type UnprefixedRoutePath = WithoutTrailingSlash<WithoutLocalePrefix<FileRouteTypes["fullPaths"]>>;

export type LocalizedLinkPath =
  UnprefixedRoutePath | `${UnprefixedRoutePath}?${string}` | `${UnprefixedRoutePath}#${string}`;

type LocalizedLinkProps = Omit<ComponentProps<"a">, "href"> & {
  to: LocalizedLinkPath;
  // Extra query parameters merged into `to`, for values only known at runtime.
  search?: Readonly<Record<string, string>>;
};

function mergeSearch(path: string, search: Readonly<Record<string, string>> | undefined) {
  if (!search) {
    return path;
  }

  const hashIndex = path.indexOf("#");
  const base = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : "";
  const searchIndex = base.indexOf("?");
  const pathname = searchIndex >= 0 ? base.slice(0, searchIndex) : base;
  const params = new URLSearchParams(searchIndex >= 0 ? base.slice(searchIndex) : "");
  for (const [key, value] of Object.entries(search)) {
    params.set(key, value);
  }
  const query = params.toString();

  return `${pathname}${query ? `?${query}` : ""}${hash}`;
}

export function LocalizedLink({ to, search, ...props }: LocalizedLinkProps) {
  const locale = useLocale();
  const router = useRouter();
  const href = getLocalizedPath(mergeSearch(to, search), locale);
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    props.onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      props.target === "_blank"
    ) {
      return;
    }

    event.preventDefault();
    void router.navigate({ href });
  };

  return <a {...props} href={href} onClick={handleClick} />;
}
