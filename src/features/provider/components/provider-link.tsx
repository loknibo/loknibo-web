import { useRouter } from "@tanstack/react-router";
import type { ComponentProps, MouseEvent } from "react";

import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

type ProviderLinkProps = Omit<ComponentProps<"a">, "href"> & {
  // A resolved, unprefixed in-app path with dynamic segments already filled in,
  // e.g. "/provider/gigs/gig_123". The locale prefix is applied here. Use this
  // for dynamic provider routes the typed LocalizedLinkPath cannot express;
  // prefer LocalizedLink for static paths. Mirrors `SeekerLink`.
  to: string;
};

export function ProviderLink({ to, ...props }: ProviderLinkProps) {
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
