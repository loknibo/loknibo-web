import { describe, expect, it } from "vitest";

import type { GigMedia, GigStatus, ProviderGig } from "@/features/provider/gigs/types";
import {
  groupGigsByCategory,
  previewCategorySlugs,
  previewCoverGig,
  previewPrimaryCategorySlug,
  previewServiceAreas,
  publishedGigs,
} from "@/features/provider/public-preview";

function gig(overrides: Partial<ProviderGig> = {}): ProviderGig {
  return {
    id: "gig_1",
    serviceSlug: "home-cleaning",
    categorySlug: "cleaning",
    subcategorySlug: "residential",
    title: "Deep home cleaning",
    shortDescription: "Thorough cleaning for your whole home.",
    description: "Full-home deep clean.",
    included: null,
    excluded: null,
    pricingModel: "fixed",
    price: 1500,
    priceUnit: "job",
    variants: [],
    additionalCharges: [],
    media: [],
    coverMediaId: null,
    serviceAreas: ["Dhanmondi"],
    availabilityMode: "inherit",
    status: "published",
    createdAt: "2027-01-01T00:00:00.000Z",
    updatedAt: "2027-01-01T00:00:00.000Z",
    publishedAt: "2027-01-01T00:00:00.000Z",
    ...overrides,
  };
}

const media = (id: string): GigMedia => ({ id, dataUrl: `data:image/png;base64,${id}`, name: id });

describe("provider public-preview projection", () => {
  it("keeps only published gigs out of the mixed workspace set", () => {
    const statuses: GigStatus[] = ["draft", "published", "paused", "archived", "published"];
    const gigs = statuses.map((status, index) => gig({ id: `gig_${index}`, status }));

    const result = publishedGigs(gigs);

    expect(result.map((item) => item.id)).toEqual(["gig_1", "gig_4"]);
  });

  it("collects distinct category slugs in first-seen order", () => {
    const gigs = [
      gig({ id: "a", categorySlug: "cleaning" }),
      gig({ id: "b", categorySlug: "plumbing" }),
      gig({ id: "c", categorySlug: "cleaning" }),
    ];

    expect(previewCategorySlugs(gigs)).toEqual(["cleaning", "plumbing"]);
  });

  it("unions service areas across gigs without duplicates", () => {
    const gigs = [
      gig({ id: "a", serviceAreas: ["Dhanmondi", "Gulshan"] }),
      gig({ id: "b", serviceAreas: ["Gulshan", "Banani"] }),
    ];

    expect(previewServiceAreas(gigs)).toEqual(["Dhanmondi", "Gulshan", "Banani"]);
  });

  it("groups gigs by category preserving arrival order", () => {
    const gigs = [
      gig({ id: "a", categorySlug: "cleaning" }),
      gig({ id: "b", categorySlug: "plumbing" }),
      gig({ id: "c", categorySlug: "cleaning" }),
    ];

    const groups = groupGigsByCategory(gigs);

    expect(groups.map((group) => group.categorySlug)).toEqual(["cleaning", "plumbing"]);
    expect(groups[0].gigs.map((item) => item.id)).toEqual(["a", "c"]);
  });

  it("picks the first gig with a cover image as the banner, else null", () => {
    const withoutMedia = gig({ id: "a" });
    const withMedia = gig({ id: "b", media: [media("m1")], coverMediaId: "m1" });

    expect(previewCoverGig([withoutMedia, withMedia])?.id).toBe("b");
    expect(previewCoverGig([withoutMedia])).toBeNull();
  });

  it("uses the first gig's category as the theme, null when there are none", () => {
    expect(previewPrimaryCategorySlug([gig({ categorySlug: "painting" })])).toBe("painting");
    expect(previewPrimaryCategorySlug([])).toBeNull();
  });
});
