import { ProviderCover } from "@/features/seeker/components/provider-cover";
import { cn } from "@/lib/utils";

import type { ProviderGig } from "../types";

// The gig's banner: the provider's uploaded cover image when present, otherwise
// the shared category-tinted placeholder. The image is decorative here (the
// gig title carries the meaning), so it uses an empty alt.
export function GigCover({
  gig,
  className,
}: {
  gig: Pick<ProviderGig, "media" | "coverMediaId" | "categorySlug">;
  className?: string;
}) {
  const cover = gig.media.find((item) => item.id === gig.coverMediaId) ?? gig.media[0] ?? null;

  if (cover) {
    return <img alt="" className={cn("bg-muted object-cover", className)} src={cover.dataUrl} />;
  }

  return <ProviderCover categorySlug={gig.categorySlug} className={className} />;
}
