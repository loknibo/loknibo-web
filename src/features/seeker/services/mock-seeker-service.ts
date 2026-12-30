import type {
  ProviderProfile,
  ProviderSummary,
  SearchFilters,
  SearchResults,
  SeekerService,
  ServiceArea,
  ServiceCategory,
} from "../types";

// Extra public profile detail keyed by provider id, merged with the summary by
// getProvider. Providers omitted here fall back to an empty profile (no about,
// no services, no reviews) so the page's empty states are exercised and nothing
// is fabricated for them.
type ProviderDetailSeed = Pick<
  ProviderProfile,
  "about" | "experienceYears" | "serviceAreas" | "services" | "reviews" | "availabilityNote"
>;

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
    servicePreview: ["AC servicing & cleaning", "AC repair"],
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
    servicePreview: ["Wiring repair", "Light installation"],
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
    servicePreview: ["Leak repair", "Tap installation"],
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
    servicePreview: ["Home cleaning", "Kitchen cleaning"],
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
    servicePreview: ["Refrigerator repair", "Washing machine repair"],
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
    servicePreview: ["Furniture repair", "Custom shelving"],
  },
];

const providerDetailSeed: Record<string, ProviderDetailSeed> = {
  "prov-ac-01": {
    about:
      "Air conditioning specialist with over a decade of servicing split and window units across Dhaka. Fast diagnostics, genuine parts, and a workmanship guarantee.",
    experienceYears: 11,
    serviceAreas: ["Dhanmondi, Dhaka", "Lalmatia, Dhaka", "Mohammadpur, Dhaka"],
    services: [
      {
        id: "svc-ac-service",
        name: "AC servicing & cleaning",
        description: "Full cleaning, gas check and performance tune-up for split or window units.",
        price: 600,
        priceUnit: "visit",
      },
      {
        id: "svc-ac-repair",
        name: "AC repair",
        description: "Diagnosis and repair of cooling, compressor and electrical faults.",
        price: null,
        priceUnit: null,
      },
    ],
    reviews: [
      {
        id: "rev-ac-1",
        reviewerName: "Tanvir A.",
        rating: 5,
        comment: "Arrived on time and fixed the cooling issue quickly. Very professional.",
        createdAt: "2026-11-18",
      },
      {
        id: "rev-ac-2",
        reviewerName: "Sadia R.",
        rating: 4,
        comment: "Good service, fair price. Would call again.",
        createdAt: "2026-10-02",
      },
    ],
    availabilityNote: "Usually available within 24 hours",
  },
  "prov-plumb-01": {
    about:
      "Trusted plumber handling leaks, fittings and bathroom installations with clean, reliable work.",
    experienceYears: 8,
    serviceAreas: ["Lalmatia, Dhaka", "Dhanmondi, Dhaka"],
    services: [
      {
        id: "svc-plumb-leak",
        name: "Leak repair",
        description: "Locate and repair pipe and tap leaks.",
        price: 500,
        priceUnit: "visit",
      },
    ],
    reviews: [
      {
        id: "rev-plumb-1",
        reviewerName: "Imran H.",
        rating: 5,
        comment: "Stopped a stubborn leak the same day. Highly recommended.",
        createdAt: "2026-12-01",
      },
    ],
    availabilityNote: null,
  },
};

type MockSeekerServiceOptions = {
  delay?: number;
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

// Representative client-side filtering. A real backend would run this as an
// indexed query (including proximity for "nearest"); the mock approximates it
// over the seed and never computes distance from private coordinates.
function applyFilters(providers: ProviderSummary[], filters: SearchFilters): ProviderSummary[] {
  const query = filters.query?.trim().toLowerCase();
  // Case-insensitive match against the provider's public service-area label.
  // Chips pass a full label (e.g. "Dhanmondi, Dhaka") for a precise match; a
  // broader fragment (e.g. "Dhaka") intentionally matches every provider in
  // that city. This is representative area matching only — never proximity.
  const area = filters.area?.trim().toLowerCase();

  const matched = providers.filter((provider) => {
    if (filters.category?.length && !filters.category.includes(provider.categorySlug)) {
      return false;
    }

    if (area && !provider.serviceAreaLabel.toLowerCase().includes(area)) {
      return false;
    }

    if (filters.verifiedOnly && !provider.verified) {
      return false;
    }

    if (filters.minRating !== undefined) {
      if (provider.rating === null || provider.rating < filters.minRating) {
        return false;
      }
    }

    if (query) {
      const haystack = `${provider.name} ${provider.categorySlug}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  if (filters.sort === "rating") {
    return [...matched].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  }

  // "nearest" would rank by backend proximity; without coordinates the mock
  // preserves the representative order. "relevance" also keeps seed order.
  return matched;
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

    async getCategory(slug, signal) {
      await wait(signal);
      return clone(categorySeed.find((category) => category.slug === slug) ?? null);
    },

    async listServiceAreas(signal) {
      await wait(signal);
      // Derive distinct public areas with real provider counts from the seed,
      // deduplicated by a normalized key while keeping one display label. A real
      // backend would return the actual coverage catalog from a spatial index
      // over public service areas, never from private residential coordinates.
      const byArea = new Map<string, ServiceArea>();

      for (const provider of providerSeed) {
        const key = provider.serviceAreaLabel.trim().toLowerCase();
        const existing = byArea.get(key);

        if (existing) {
          existing.count += 1;
        } else {
          byArea.set(key, { label: provider.serviceAreaLabel, count: 1 });
        }
      }

      return Array.from(byArea.values()).sort((a, b) => a.label.localeCompare(b.label));
    },

    async listNearbyProviders(_input, signal) {
      await wait(signal);
      // A real backend would rank by proximity to the selected location using a
      // spatial query over public service-area coordinates. The mock returns a
      // representative set unchanged.
      return clone(providerSeed);
    },

    async getProvider(providerId, signal) {
      await wait(signal);
      const summary = providerSeed.find((provider) => provider.id === providerId);

      if (!summary) {
        return null;
      }

      const detail = providerDetailSeed[providerId];
      const profile: ProviderProfile = {
        ...summary,
        about: detail?.about ?? "",
        experienceYears: detail?.experienceYears ?? null,
        serviceAreas: detail?.serviceAreas ?? [summary.serviceAreaLabel],
        services: detail?.services ?? [],
        reviews: detail?.reviews ?? [],
        availabilityNote: detail?.availabilityNote ?? null,
      };

      return clone(profile);
    },

    async search(filters, signal) {
      await wait(signal);
      const query = filters.query?.trim().toLowerCase();
      const results: SearchResults = {
        categories: query
          ? clone(categorySeed.filter((category) => category.slug.includes(query)))
          : [],
        providers: clone(applyFilters(providerSeed, filters)),
      };
      return results;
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
    getCategory: unavailable,
    listServiceAreas: unavailable,
    listNearbyProviders: unavailable,
    getProvider: unavailable,
    search: unavailable,
    listSavedProviderIds: unavailable,
    listSavedProviders: unavailable,
    setProviderSaved: unavailable,
  };
}

export const seekerService: SeekerService = import.meta.env.PROD
  ? createUnavailableSeekerService()
  : createMockSeekerService();
