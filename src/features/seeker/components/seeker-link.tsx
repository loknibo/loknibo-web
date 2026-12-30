import { useRouter } from "@tanstack/react-router";
import type { ComponentProps, MouseEvent } from "react";

import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

type SeekerLinkProps = Omit<ComponentProps<"a">, "href"> & {
  // A resolved, unprefixed in-app path (dynamic segments already filled in),
  // e.g. "/seeker/categories/electrical". The locale prefix is applied here.
  // Use this for dynamic routes that the typed LocalizedLinkPath cannot express;
  // prefer LocalizedLink for static paths.
  to: string;
};

export function SeekerLink({ to, ...props }: SeekerLinkProps) {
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
