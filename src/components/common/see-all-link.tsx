import type { ReactNode } from "react";

import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/ui/icon";

import { LocalizedLink, type LocalizedLinkPath } from "./localized-link";

type SeeAllLinkProps = {
  // Unprefixed, typed in-app path (query/hash allowed), e.g. "/seeker/search"
  // or "/seeker/search?sort=rating". The locale prefix is applied by LocalizedLink.
  to: LocalizedLinkPath;
  children: ReactNode;
};

// The single "See all" / "Explore all" affordance used in section headers across
// the app, so every one reads the same: brand-colored label plus a trailing
// arrow. Reach for this instead of styling a one-off link.
export function SeeAllLink({ to, children }: SeeAllLinkProps) {
  return (
    <LocalizedLink
      className="inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:underline"
      to={to}
    >
      {children}
      <Icon aria-hidden="true" className="size-4" icon={ArrowRight01Icon} />
    </LocalizedLink>
  );
}
