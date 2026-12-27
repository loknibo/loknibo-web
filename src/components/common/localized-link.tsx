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
};

export function LocalizedLink({ to, ...props }: LocalizedLinkProps) {
  const locale = useLocale();
  const router = useRouter();
  const href = getLocalizedPath(to, locale);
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
