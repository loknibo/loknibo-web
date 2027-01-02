// Pure helpers that project the provider's own authored data (identity + gigs)
// into the shape the public profile preview renders. Nothing here fabricates a
// backend projection: a seeker's `ProviderProfile` is assembled server-side and
// carries ratings, reviews and portfolio this workspace has no source for. The
// preview therefore composes only what the provider genuinely authored — the
// published gigs — and the UI shows honest empty states for the rest.

import type { ProviderGig } from "./gigs/types";

export type PreviewServiceGroup = { categorySlug: string; gigs: ProviderGig[] };

// Only published gigs are customer-visible; drafts, paused and archived gigs are
// provider-private and never appear in the preview (mirroring what discovery
// would return at the backend boundary).
export function publishedGigs(gigs: readonly ProviderGig[]): ProviderGig[] {
  return gigs.filter((gig) => gig.status === "published");
}

// The distinct categories a provider's published gigs span, in first-seen order,
// for the profile's category chips. Empty when the provider has no published
// gigs.
export function previewCategorySlugs(gigs: readonly ProviderGig[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const gig of gigs) {
    if (!seen.has(gig.categorySlug)) {
      seen.add(gig.categorySlug);
      result.push(gig.categorySlug);
    }
  }
  return result;
}

// The union of service areas across published gigs, de-duplicated in first-seen
// order. These are public area labels the provider typed per gig; never a
// private coordinate.
export function previewServiceAreas(gigs: readonly ProviderGig[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const gig of gigs) {
    for (const area of gig.serviceAreas) {
      if (!seen.has(area)) {
        seen.add(area);
        result.push(area);
      }
    }
  }
  return result;
}

// Groups published gigs by category for the services section, preserving the
// order gigs arrive in so a provider spanning several categories shows one group
// per category.
export function groupGigsByCategory(gigs: readonly ProviderGig[]): PreviewServiceGroup[] {
  const groups = new Map<string, ProviderGig[]>();
  for (const gig of gigs) {
    const existing = groups.get(gig.categorySlug);
    if (existing) {
      existing.push(gig);
    } else {
      groups.set(gig.categorySlug, [gig]);
    }
  }
  return Array.from(groups, ([categorySlug, items]) => ({ categorySlug, gigs: items }));
}

// The first published gig carrying a cover image, used as the profile banner.
// The provider's own gig photo doubles as the cover; without one the UI falls
// back to the generated category banner.
export function previewCoverGig(gigs: readonly ProviderGig[]): ProviderGig | null {
  return gigs.find((gig) => gig.media.length > 0) ?? null;
}

// The category that themes the profile when no gig supplies a cover image: the
// first published gig's category, or null when there are no published gigs.
export function previewPrimaryCategorySlug(gigs: readonly ProviderGig[]): string | null {
  return gigs[0]?.categorySlug ?? null;
}
