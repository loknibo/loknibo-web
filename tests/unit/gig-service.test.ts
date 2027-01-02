import { describe, expect, it } from "vitest";

import {
  createMockGigService,
  createUnavailableGigService,
  gigPublishingGaps,
} from "@/features/provider/gigs/mock-gig-service";
import {
  buildGigDraftInput,
  emptyGigFormValues,
  gigFormSchema,
} from "@/features/provider/gigs/schemas";
import type { GigDraftInput } from "@/features/provider/gigs/types";
import { gigStartingPrice, toSeekerPricing } from "@/features/provider/gigs/types";

function createStorage(): Storage {
  const map = new Map<string, string>();

  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => Array.from(map.keys())[index] ?? null,
    removeItem: (key) => map.delete(key),
    setItem: (key, value) => map.set(key, value),
  } satisfies Storage;
}

// "home-cleaning" is a seeded catalog service (category "cleaning",
// subcategory "residential").
function draft(overrides: Partial<GigDraftInput> = {}): GigDraftInput {
  return {
    serviceSlug: "home-cleaning",
    title: "Deep home cleaning",
    shortDescription: "Thorough cleaning for your whole home.",
    description: "Full-home deep clean covering floors, kitchen and bathrooms.",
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
    ...overrides,
  };
}

describe("mock gig service", () => {
  it("creates a gig as a draft and derives its category from the service", async () => {
    const service = createMockGigService({ delay: 0, storage: createStorage() });

    const gig = await service.createGig(draft());

    expect(gig.status).toBe("draft");
    expect(gig.categorySlug).toBe("cleaning");
    expect(gig.subcategorySlug).toBe("residential");
    expect(gig.publishedAt).toBeNull();
  });

  it("rejects an unknown catalog service", async () => {
    const service = createMockGigService({ delay: 0, storage: createStorage() });

    await expect(service.createGig(draft({ serviceSlug: "not-a-service" }))).rejects.toMatchObject({
      code: "INVALID_INPUT",
    });
  });

  it("persists gigs across service instances", async () => {
    const storage = createStorage();
    const service = createMockGigService({ delay: 0, storage });
    const created = await service.createGig(draft());

    const reopened = createMockGigService({ delay: 0, storage });
    const gigs = await reopened.listGigs();
    expect(gigs).toHaveLength(1);
    expect(gigs[0]?.id).toBe(created.id);
  });

  it("publishes a complete gig and stamps publishedAt", async () => {
    const service = createMockGigService({ delay: 0, storage: createStorage() });
    const gig = await service.createGig(draft());

    const published = await service.setStatus(gig.id, "published");
    expect(published.status).toBe("published");
    expect(published.publishedAt).not.toBeNull();
  });

  it("blocks publishing a gig that is missing required details", async () => {
    const service = createMockGigService({ delay: 0, storage: createStorage() });
    const gig = await service.createGig(draft({ serviceAreas: [], price: null }));

    await expect(service.setStatus(gig.id, "published")).rejects.toMatchObject({
      code: "NOT_PUBLISHABLE",
    });
  });

  it("rejects an illegal status transition", async () => {
    const service = createMockGigService({ delay: 0, storage: createStorage() });
    const gig = await service.createGig(draft());
    await service.setStatus(gig.id, "archived");

    await expect(service.setStatus(gig.id, "published")).rejects.toMatchObject({
      code: "INVALID_TRANSITION",
    });
  });

  it("pauses and resumes a published gig without re-stamping publishedAt", async () => {
    const service = createMockGigService({ delay: 0, storage: createStorage() });
    const gig = await service.createGig(draft());
    const published = await service.setStatus(gig.id, "published");
    const paused = await service.setStatus(gig.id, "paused");
    const resumed = await service.setStatus(gig.id, "published");

    expect(paused.status).toBe("paused");
    expect(resumed.status).toBe("published");
    expect(resumed.publishedAt).toBe(published.publishedAt);
  });

  it("duplicates a gig back to draft status", async () => {
    const service = createMockGigService({ delay: 0, storage: createStorage() });
    const gig = await service.createGig(draft());
    await service.setStatus(gig.id, "published");

    const copy = await service.duplicateGig(gig.id);
    expect(copy.id).not.toBe(gig.id);
    expect(copy.status).toBe("draft");
    expect(copy.publishedAt).toBeNull();
    expect(copy.title).toBe(gig.title);
  });

  it("persists an authored cover image and points coverMediaId at it", async () => {
    const storage = createStorage();
    const service = createMockGigService({ delay: 0, storage });
    const cover = { id: "m1", dataUrl: "data:image/png;base64,AAAA", name: "cover.png" };
    const gig = await service.createGig(draft({ media: [cover], coverMediaId: "m1" }));
    expect(gig.media).toHaveLength(1);
    expect(gig.coverMediaId).toBe("m1");

    // The editor authors the cover, so an update replaces it (here, removes it).
    const updated = await service.updateGig(gig.id, draft({ media: [], coverMediaId: null }));
    expect(updated.media).toHaveLength(0);
    expect(updated.coverMediaId).toBeNull();
  });

  it("drops a coverMediaId that does not reference a stored media item", async () => {
    const storage = createStorage();
    const service = createMockGigService({ delay: 0, storage });
    // A dangling cover id falls back to the first media item, or null when empty.
    const gig = await service.createGig(draft({ media: [], coverMediaId: "missing" }));
    expect(gig.coverMediaId).toBeNull();
  });

  it("stays unavailable in the production build", async () => {
    const service = createUnavailableGigService();

    expect(await service.listGigs()).toEqual([]);
    await expect(service.createGig(draft())).rejects.toMatchObject({ code: "GIG_UNAVAILABLE" });
  });
});

describe("gig pricing helpers", () => {
  it("reports the lowest advertised amount across base and variants", () => {
    expect(
      gigStartingPrice({
        pricingModel: "starting",
        price: 2000,
        variants: [
          { id: "a", name: "Small", description: null, amount: 1200, unit: null },
          { id: "b", name: "Large", description: null, amount: 3000, unit: null },
        ],
      }),
    ).toBe(1200);
  });

  it("has no starting price for a quote model", () => {
    expect(gigStartingPrice({ pricingModel: "quote", price: null, variants: [] })).toBeNull();
  });

  it("projects a quote model onto the seeker quote type with no price", () => {
    expect(
      toSeekerPricing({ pricingModel: "negotiable", price: null, priceUnit: null, variants: [] }),
    ).toEqual({ pricingType: "quote", price: null, priceUnit: null });
  });

  it("projects an hourly model onto a seeker starting price", () => {
    expect(
      toSeekerPricing({ pricingModel: "hourly", price: 500, priceUnit: "hour", variants: [] }),
    ).toEqual({ pricingType: "starting", price: 500, priceUnit: "hour" });
  });
});

describe("gig form schema", () => {
  it("accepts a minimal draft so an incomplete gig can be saved", () => {
    // The form enforces structure only; publish completeness is a separate gate.
    const result = gigFormSchema.safeParse(emptyGigFormValues("home-cleaning"));
    expect(result.success).toBe(true);
  });

  it("rejects a malformed amount", () => {
    const result = gigFormSchema.safeParse({
      ...emptyGigFormValues("home-cleaning"),
      price: "12.999",
    });
    expect(result.success).toBe(false);
  });

  it("builds a draft input, parsing amounts and dropping prices for quote models", () => {
    const values = gigFormSchema.parse({
      ...emptyGigFormValues("home-cleaning"),
      title: "Deep clean",
      shortDescription: "Short line",
      description: "Longer description of the gig",
      pricingModel: "quote",
      price: "1500",
      serviceAreas: ["Dhanmondi"],
    });

    const input = buildGigDraftInput(values);
    expect(input.pricingModel).toBe("quote");
    expect(input.price).toBeNull();
    expect(input.priceUnit).toBeNull();
    expect(input.serviceAreas).toEqual(["Dhanmondi"]);
    expect(input.media).toEqual([]);
    expect(input.coverMediaId).toBeNull();
  });

  it("carries an authored cover into media and sets coverMediaId", () => {
    const cover = { id: "m1", dataUrl: "data:image/png;base64,AAAA", name: "cover.png" };
    const values = gigFormSchema.parse({ ...emptyGigFormValues("home-cleaning"), cover });

    const input = buildGigDraftInput(values);
    expect(input.media).toEqual([cover]);
    expect(input.coverMediaId).toBe("m1");
  });

  it("flags every unmet publishing requirement", () => {
    const gaps = gigPublishingGaps({
      serviceSlug: "",
      title: "ab",
      shortDescription: "",
      description: "",
      pricingModel: "fixed",
      price: null,
      variants: [],
      serviceAreas: [],
    });
    expect(gaps).toEqual(
      expect.arrayContaining([
        "service",
        "title",
        "shortDescription",
        "description",
        "pricing",
        "serviceAreas",
      ]),
    );
  });
});
