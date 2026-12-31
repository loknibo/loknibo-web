import { describe, expect, it } from "vitest";

import { createMockSeekerService } from "@/features/seeker/services/mock-seeker-service";

function service() {
  return createMockSeekerService({ delay: 0 });
}

describe("mock seeker service — search", () => {
  it("matches providers by name", async () => {
    const results = await service().search({ query: "rafiqul" });
    expect(results.providers.map((provider) => provider.id)).toEqual(["prov-ac-01"]);
  });

  it("filters by category through active offerings", async () => {
    const results = await service().search({ category: ["plumbing"] });
    expect(results.providers.map((provider) => provider.id)).toEqual(["prov-plumb-01"]);
    expect(results.providers[0]?.categorySlugs).toContain("plumbing");
  });

  it("matches any of several selected categories", async () => {
    const results = await service().search({ category: ["plumbing", "cleaning"] });
    const ids = results.providers.map((provider) => provider.id);
    expect([...ids].sort()).toEqual(["prov-clean-01", "prov-plumb-01"]);
  });

  it("excludes unverified providers when verifiedOnly is set", async () => {
    const results = await service().search({ verifiedOnly: true });
    expect(results.providers.every((provider) => provider.verified)).toBe(true);
    expect(results.providers.some((provider) => provider.id === "prov-appliance-01")).toBe(false);
  });

  it("drops unrated and below-threshold providers for a minimum rating", async () => {
    const results = await service().search({ minRating: 4.7 });
    expect(results.providers.every((provider) => (provider.rating ?? 0) >= 4.7)).toBe(true);
    // The unrated provider is excluded, never shown with a fabricated rating.
    expect(results.providers.some((provider) => provider.rating === null)).toBe(false);
  });

  it("sorts by rating descending with unrated last", async () => {
    const results = await service().search({ sort: "rating" });
    const ratings = results.providers.map((provider) => provider.rating ?? -1);
    const sorted = [...ratings].sort((a, b) => b - a);
    expect(ratings).toEqual(sorted);
    expect(results.providers.at(-1)?.rating).toBeNull();
  });

  it("surfaces matching categories only when a query is present", async () => {
    const withQuery = await service().search({ query: "ac" });
    expect(withQuery.categories.map((category) => category.slug)).toContain("ac-cooling");

    const withoutQuery = await service().search({});
    expect(withoutQuery.categories).toHaveLength(0);
  });

  it("filters by a full public area label, case-insensitively", async () => {
    const results = await service().search({ area: "dhanmondi, dhaka" });
    expect(results.providers.length).toBeGreaterThan(0);
    expect(
      results.providers.every((provider) => provider.serviceAreaLabel === "Dhanmondi, Dhaka"),
    ).toBe(true);
  });

  it("treats a city fragment as every provider in that city, never proximity", async () => {
    const results = await service().search({ area: "dhaka" });
    // All seed providers list a Dhaka area, so a city-level fragment matches all.
    expect(results.providers.length).toBe((await service().search({})).providers.length);
  });

  it("combines area with other filters without widening results", async () => {
    const results = await service().search({ area: "Dhanmondi, Dhaka", category: ["ac-cooling"] });
    expect(results.providers.map((provider) => provider.id)).toEqual(["prov-ac-01"]);
  });
});

describe("mock seeker service — providers and offerings", () => {
  it("returns a multi-category provider once per category, with only that category's services", async () => {
    const electrical = await service().search({ category: ["electrical"] });
    const rahim = electrical.providers.filter((provider) => provider.id === "prov-multi-01");
    // Deduplicated: two electrical offerings, one card.
    expect(rahim).toHaveLength(1);
    expect(rahim[0]?.offerings.every((offering) => offering.categorySlug === "electrical")).toBe(
      true,
    );

    const appliance = await service().search({ category: ["appliance-repair"] });
    expect(appliance.providers.some((provider) => provider.id === "prov-multi-01")).toBe(true);
  });

  it("derives category membership across multiple categories from active offerings", async () => {
    const provider = await service().getProvider("prov-multi-01");
    expect(provider?.categorySlugs).toEqual(["electrical", "ac-cooling", "appliance-repair"]);
  });

  it("prices each offering independently with an explicit pricing type", async () => {
    const provider = await service().getProvider("prov-ac-01");
    const byService = new Map(
      provider?.offerings.map((offering) => [offering.serviceSlug, offering]),
    );
    expect(byService.get("ac-servicing")).toMatchObject({ pricingType: "fixed", price: 600 });
    expect(byService.get("ac-installation")).toMatchObject({
      pricingType: "starting",
      price: 1500,
    });
    expect(byService.get("ac-repair")).toMatchObject({ pricingType: "quote", price: null });
  });

  it("excludes inactive offerings from the public profile", async () => {
    const provider = await service().getProvider("prov-elec-01");
    // switch-repair is seeded inactive for this provider.
    expect(provider?.offerings.some((offering) => offering.serviceSlug === "switch-repair")).toBe(
      false,
    );
    expect(provider?.offerings.every((offering) => offering.active)).toBe(true);
  });

  it("searches services as well as providers, by catalog slug", async () => {
    const results = await service().search({ query: "wiring" });
    const ids = results.providers.map((provider) => provider.id);
    expect(ids).toContain("prov-elec-01");
    expect(ids).toContain("prov-multi-01");
  });
});

describe("mock seeker service — provider portfolio (gallery)", () => {
  it("returns only published items, ordered by display order", async () => {
    const provider = await service().getProvider("prov-ac-01");
    const portfolio = provider?.portfolio ?? [];
    // The seed includes a draft item that must never reach a seeker.
    expect(portfolio.map((item) => item.id)).toEqual(["pf-ac-01-1", "pf-ac-01-2", "pf-ac-01-3"]);
    expect(portfolio.every((item) => item.displayOrder > 0)).toBe(true);
  });

  it("excludes hidden items", async () => {
    const provider = await service().getProvider("prov-multi-01");
    const ids = provider?.portfolio.map((item) => item.id) ?? [];
    expect(ids).not.toContain("pf-multi-01-hidden");
    expect(ids).toEqual(["pf-multi-01-1", "pf-multi-01-2"]);
  });

  it("resolves the associated offering's service and category, and leaves general items unlinked", async () => {
    const provider = await service().getProvider("prov-ac-01");
    const byId = new Map(provider?.portfolio.map((item) => [item.id, item]));
    // Linked to the AC servicing offering.
    expect(byId.get("pf-ac-01-1")).toMatchObject({
      offeringId: "off-ac-01-servicing",
      serviceSlug: "ac-servicing",
      categorySlug: "ac-cooling",
      mediaType: "image",
    });
    // A general-portfolio video with no offering association.
    expect(byId.get("pf-ac-01-3")).toMatchObject({
      offeringId: null,
      serviceSlug: null,
      categorySlug: null,
      mediaType: "video",
    });
  });

  it("lists published photo highlights across providers, attributed to each", async () => {
    const highlights = await service().listWorkHighlights();
    const ids = highlights.map((item) => item.id);

    expect(highlights.length).toBeGreaterThan(0);
    expect(highlights.length).toBeLessThanOrEqual(8);
    expect(ids).not.toContain("pf-ac-01-draft");
    expect(ids).not.toContain("pf-multi-01-hidden");
    expect(highlights.every((item) => item.mediaType === "image")).toBe(true);
    expect(highlights.every((item) => item.providerName.length > 0)).toBe(true);
    // Round-robin: the first round holds at most one item per provider.
    const firstRound = highlights.slice(0, new Set(highlights.map((i) => i.providerId)).size);
    expect(new Set(firstRound.map((item) => item.providerId)).size).toBe(firstRound.length);
  });

  it("returns an empty portfolio for a provider with no seeded media", async () => {
    const provider = await service().getProvider("prov-plumb-01");
    expect(provider?.portfolio).toEqual([]);
  });
});

describe("mock seeker service — open-request matching", () => {
  it("prioritizes a provider who offers all selected services", async () => {
    // Rahim (prov-multi-01) offers both wiring (electrical) and ac-servicing
    // (ac-cooling); no other seeded provider offers both.
    const result = await service().matchProviders({
      serviceSlugs: ["wiring", "ac-servicing"],
    });
    expect(result.fullMatches.map((match) => match.provider.id)).toContain("prov-multi-01");
    expect(result.fullMatches.every((match) => match.coversAll)).toBe(true);
    expect(result.unmatchedServiceSlugs).toEqual([]);
  });

  it("reports no complete match and offers partial providers to split across", async () => {
    // Leak repair (plumbing) and AC servicing (ac-cooling) are not offered
    // together by any single provider.
    const result = await service().matchProviders({
      serviceSlugs: ["leak-repair", "ac-servicing"],
    });
    expect(result.fullMatches).toEqual([]);
    expect(result.partialMatches.length).toBeGreaterThan(0);
    // Every requested service is covered by some provider, just not one.
    expect(result.unmatchedServiceSlugs).toEqual([]);
    const plumber = result.partialMatches.find((match) => match.provider.id === "prov-plumb-01");
    expect(plumber?.matchedServiceSlugs).toEqual(["leak-repair"]);
  });

  it("surfaces services no provider offers rather than dropping them", async () => {
    // interior-painting exists in the catalog but no seeded provider offers it.
    const result = await service().matchProviders({
      serviceSlugs: ["ac-servicing", "interior-painting"],
    });
    expect(result.unmatchedServiceSlugs).toEqual(["interior-painting"]);
    expect(result.fullMatches).toEqual([]);
  });

  it("does not match an inactive offering", async () => {
    // switch-repair is active only for Rahim; Shahidul's is inactive.
    const result = await service().matchProviders({ serviceSlugs: ["switch-repair"] });
    const ids = result.fullMatches.map((match) => match.provider.id);
    expect(ids).toContain("prov-multi-01");
    expect(ids).not.toContain("prov-elec-01");
  });
});

describe("mock seeker service — service areas", () => {
  it("lists distinct public areas with real provider counts", async () => {
    const areas = await service().listServiceAreas();
    const labels = areas.map((area) => area.label);

    // Deduplicated: Dhanmondi has two providers but appears once with count 2.
    expect(labels).toEqual([...new Set(labels)]);
    const dhanmondi = areas.find((area) => area.label === "Dhanmondi, Dhaka");
    expect(dhanmondi?.count).toBe(2);
    // Sorted alphabetically by label for a stable, non-proximity ordering.
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b)));
  });
});

describe("mock seeker service — saved providers", () => {
  it("saves and unsaves idempotently without duplicates", async () => {
    const seeker = service();

    await seeker.setProviderSaved("prov-ac-01", true);
    await seeker.setProviderSaved("prov-ac-01", true);
    expect(await seeker.listSavedProviderIds()).toEqual(["prov-ac-01"]);

    const saved = await seeker.listSavedProviders();
    expect(saved.map((provider) => provider.id)).toEqual(["prov-ac-01"]);

    await seeker.setProviderSaved("prov-ac-01", false);
    expect(await seeker.listSavedProviderIds()).toEqual([]);
  });
});
