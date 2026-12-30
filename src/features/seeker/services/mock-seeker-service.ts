import type { ProviderSummary, SeekerService, ServiceCategory } from "../types";

// Development-only stand-in for the seeker discovery endpoints. Like the auth
// and profile mocks, it keeps everything in memory and is the only place that
// fabricates data. The values below are representative development seed data,
// not a production catalog: the real backend contract will replace this file
// wholesale, and category display names are localized through i18n rather than
// stored here in a single language.
//
// Documented backend gaps (to wire when the contract lands):
// - Real category and provider listings from the service.
// - Location-aware "nearby" discovery via a backend spatial query over public
//   service-area coordinates. This mock returns a representative set and does
//   not compute proximity; it must never use private residential coordinates.

// Stable category slugs. Display names resolve from
// `seeker:categories.items.<slug>` so the catalog is not pinned to one language.
const categorySeed: ServiceCategory[] = [
  { id: "cat-electrical", slug: "electrical", serviceCount: 48 },
  { id: "cat-plumbing", slug: "plumbing", serviceCount: 42 },
  { id: "cat-ac-cooling", slug: "ac-cooling", serviceCount: 31 },
  { id: "cat-appliance-repair", slug: "appliance-repair", serviceCount: 27 },
  { id: "cat-carpentry", slug: "carpentry", serviceCount: 23 },
  { id: "cat-painting", slug: "painting", serviceCount: 19 },
  { id: "cat-cleaning", slug: "cleaning", serviceCount: 56 },
];

const providerSeed: ProviderSummary[] = [
  {
    id: "prov-ac-01",
    name: "Rafiqul Islam",
    avatarUrl: null,
    categorySlug: "ac-cooling",
    rating: 4.8,
    reviewCount: 126,
    serviceAreaLabel: "Dhanmondi, Dhaka",
    startingPrice: 600,
    priceUnit: "visit",
    verified: true,
  },
  {
    id: "prov-elec-01",
    name: "Shahidul Haque",
    avatarUrl: null,
    categorySlug: "electrical",
    rating: 4.6,
    reviewCount: 83,
    serviceAreaLabel: "Mohammadpur, Dhaka",
    startingPrice: 400,
    priceUnit: "visit",
    verified: true,
  },
  {
    id: "prov-plumb-01",
    name: "Abdul Karim",
    avatarUrl: null,
    categorySlug: "plumbing",
    rating: 4.9,
    reviewCount: 211,
    serviceAreaLabel: "Lalmatia, Dhaka",
    startingPrice: 500,
    priceUnit: "visit",
    verified: true,
  },
  {
    id: "prov-clean-01",
    name: "Nasima Begum",
    avatarUrl: null,
    categorySlug: "cleaning",
    rating: 4.7,
    reviewCount: 64,
    serviceAreaLabel: "Dhanmondi, Dhaka",
    startingPrice: 1200,
    priceUnit: "job",
    verified: false,
  },
  {
    id: "prov-appliance-01",
    name: "Jahangir Alam",
    avatarUrl: null,
    categorySlug: "appliance-repair",
    rating: null,
    reviewCount: 0,
    serviceAreaLabel: "Shyamoli, Dhaka",
    startingPrice: null,
    priceUnit: null,
    verified: false,
  },
  {
    id: "prov-carpentry-01",
    name: "Mizanur Rahman",
    avatarUrl: null,
    categorySlug: "carpentry",
    rating: 4.5,
    reviewCount: 37,
    serviceAreaLabel: "Kalabagan, Dhaka",
    startingPrice: 350,
    priceUnit: "hour",
    verified: true,
  },
];

type MockSeekerServiceOptions = {
  delay?: number;
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createMockSeekerService({
  delay = 450,
}: MockSeekerServiceOptions = {}): SeekerService {
  const wait = (signal?: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }

      const timer = setTimeout(resolve, delay);
      signal?.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          reject(new DOMException("Aborted", "AbortError"));
        },
        { once: true },
      );
    });

  // Saved-provider state for the life of the page. A Set keeps saves unique, so
  // repeated taps are idempotent and never create duplicate records.
  const savedIds = new Set<string>();

  return {
    async listCategories(signal) {
      await wait(signal);
      return clone(categorySeed);
    },

    async listNearbyProviders(_input, signal) {
      await wait(signal);
      // A real backend would rank by proximity to the selected location using a
      // spatial query over public service-area coordinates. The mock returns a
      // representative set unchanged.
      return clone(providerSeed);
    },

    async listSavedProviderIds(signal) {
      await wait(signal);
      return Array.from(savedIds);
    },

    async listSavedProviders(signal) {
      await wait(signal);
      return clone(providerSeed.filter((provider) => savedIds.has(provider.id)));
    },

    async setProviderSaved(providerId, saved, signal) {
      await wait(signal);

      if (saved) {
        savedIds.add(providerId);
      } else {
        savedIds.delete(providerId);
      }

      return Array.from(savedIds);
    },
  };
}

export function createUnavailableSeekerService(): SeekerService {
  const unavailable = (): Promise<never> =>
    Promise.reject(new Error("Seeker discovery is not configured for production."));

  return {
    listCategories: unavailable,
    listNearbyProviders: unavailable,
    listSavedProviderIds: unavailable,
    listSavedProviders: unavailable,
    setProviderSaved: unavailable,
  };
}

export const seekerService: SeekerService = import.meta.env.PROD
  ? createUnavailableSeekerService()
  : createMockSeekerService();
