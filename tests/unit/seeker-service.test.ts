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

  it("filters by category", async () => {
    const results = await service().search({ category: ["plumbing"] });
    expect(results.providers).toHaveLength(1);
    expect(results.providers[0]?.categorySlug).toBe("plumbing");
  });

  it("matches any of several selected categories", async () => {
    const results = await service().search({ category: ["plumbing", "cleaning"] });
    const slugs = results.providers.map((provider) => provider.categorySlug);
    expect([...slugs].sort()).toEqual(["cleaning", "plumbing"]);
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
