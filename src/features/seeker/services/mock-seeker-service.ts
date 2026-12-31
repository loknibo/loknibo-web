import { type PhotoName, photos } from "@/lib/photography";

import type {
  PriceUnit,
  PricingType,
  ProviderCardOffering,
  ProviderMatch,
  ProviderPortfolioItem,
  ProviderProfile,
  ProviderReview,
  ProviderServiceOffering,
  ProviderSummary,
  SearchFilters,
  SearchResults,
  SeekerService,
  ServiceArea,
  ServiceCatalogEntry,
  ServiceCategory,
  WorkHighlight,
} from "../types";

// Development-only stand-in for the seeker discovery endpoints. Like the auth
// and profile mocks, it keeps everything in memory and is the only place that
// fabricates data. The values below are representative development seed data,
// not a production catalog: the real backend contract will replace this file
// wholesale, and category and service display names are localized through i18n
// rather than stored here in a single language.
//
// The data model is normalized: one provider has many offerings, one catalog
// service can be offered by many providers, one category contains many
// services, and a provider can offer services across multiple categories. A
// provider's category membership is derived from its active offerings, never
// stored on the provider. The only category kept on a provider is
// `primaryCategorySlug`, used for visual theming.
//
// Documented backend gaps (to wire when the contract lands):
// - Real category, catalog and provider listings from the service.
// - Location-aware "nearby" discovery via a backend spatial query over public
//   service-area coordinates. This mock returns a representative set and does
//   not compute proximity; it must never use private residential coordinates.
// - Server-side filtering and pagination of provider discovery.
// - Provider portfolio (gallery) media. This mock stores items in memory with
//   interim stock-photo URLs and returns only PUBLISHED items for a seeker. The
//   real backend must serve media from object storage (never the app
//   database), generate optimized image and video-poster thumbnails, validate
//   media type/size/duration on upload, and enforce that a provider can read
//   and manage only their own items. Provider-side upload/management is a
//   separate, not-yet-built experience.

// Stable category slugs. Display names resolve from
// `seeker:categories.items.<slug>` so the catalog is not pinned to one language.
// `serviceCount` is a representative figure; the real backend supplies actuals.
const categorySeed: ServiceCategory[] = [
  { id: "cat-electrical", slug: "electrical", serviceCount: 48 },
  { id: "cat-plumbing", slug: "plumbing", serviceCount: 42 },
  { id: "cat-ac-cooling", slug: "ac-cooling", serviceCount: 31 },
  { id: "cat-appliance-repair", slug: "appliance-repair", serviceCount: 27 },
  { id: "cat-carpentry", slug: "carpentry", serviceCount: 23 },
  { id: "cat-painting", slug: "painting", serviceCount: 19 },
  { id: "cat-cleaning", slug: "cleaning", serviceCount: 56 },
];

const categoryOrder = new Map(categorySeed.map((category, index) => [category.slug, index]));

// The shared service catalog. Names resolve from `seeker:services.items.<slug>`.
// One category contains many services; providers reference these by slug. A
// `subcategorySlug` adds an optional second level (localized via
// `seeker:subcategories.items.<slug>`), demonstrated on the larger categories
// and left null where a category needs no subdivision. `keywords` are backend-
// owned search aids (Banglish/colloquial), simulated here; never rendered.
const serviceCatalogSeed: ServiceCatalogEntry[] = [
  {
    id: "svc-wiring",
    slug: "wiring",
    categorySlug: "electrical",
    subcategorySlug: "wiring",
    keywords: {
      en: ["wiring", "house wiring", "electric line", "taar"],
      bn: ["তার", "বৈদ্যুতিক লাইন"],
    },
  },
  {
    id: "svc-switch-repair",
    slug: "switch-repair",
    categorySlug: "electrical",
    subcategorySlug: "fixtures",
    keywords: {
      en: ["switch", "socket", "board repair", "switch thik"],
      bn: ["সুইচ", "সকেট", "বোর্ড"],
    },
  },
  {
    id: "svc-light-installation",
    slug: "light-installation",
    categorySlug: "electrical",
    subcategorySlug: "fixtures",
    keywords: { en: ["light", "bulb", "led", "light lagano"], bn: ["লাইট", "বাল্ব", "এলইডি"] },
  },
  {
    id: "svc-leak-repair",
    slug: "leak-repair",
    categorySlug: "plumbing",
    subcategorySlug: "leaks",
    keywords: {
      en: ["leak", "pipe leak", "water leak", "pani leak"],
      bn: ["লিক", "পাইপ লিক", "পানি পড়া"],
    },
  },
  {
    id: "svc-tap-installation",
    slug: "tap-installation",
    categorySlug: "plumbing",
    subcategorySlug: "fittings",
    keywords: { en: ["tap", "faucet", "basin", "tap lagano"], bn: ["কল", "ট্যাপ", "বেসিন"] },
  },
  {
    id: "svc-ac-servicing",
    slug: "ac-servicing",
    categorySlug: "ac-cooling",
    subcategorySlug: "maintenance",
    keywords: {
      en: ["ac service", "ac cleaning", "gas refill", "ac thik"],
      bn: ["এসি সার্ভিস", "এসি পরিষ্কার", "গ্যাস"],
    },
  },
  {
    id: "svc-ac-installation",
    slug: "ac-installation",
    categorySlug: "ac-cooling",
    subcategorySlug: "installation",
    keywords: { en: ["ac install", "ac setup", "ac lagano"], bn: ["এসি ইনস্টল", "এসি লাগানো"] },
  },
  {
    id: "svc-ac-repair",
    slug: "ac-repair",
    categorySlug: "ac-cooling",
    subcategorySlug: "maintenance",
    keywords: {
      en: ["ac repair", "ac not cooling", "ac thik kora"],
      bn: ["এসি মেরামত", "এসি ঠান্ডা হচ্ছে না"],
    },
  },
  {
    id: "svc-refrigerator-repair",
    slug: "refrigerator-repair",
    categorySlug: "appliance-repair",
    subcategorySlug: null,
    keywords: {
      en: ["fridge", "refrigerator", "freezer", "fridge thik"],
      bn: ["ফ্রিজ", "রেফ্রিজারেটর"],
    },
  },
  {
    id: "svc-washing-machine-repair",
    slug: "washing-machine-repair",
    categorySlug: "appliance-repair",
    subcategorySlug: null,
    keywords: {
      en: ["washing machine", "washer", "washing machine thik"],
      bn: ["ওয়াশিং মেশিন", "কাপড় ধোয়ার মেশিন"],
    },
  },
  {
    id: "svc-furniture-repair",
    slug: "furniture-repair",
    categorySlug: "carpentry",
    subcategorySlug: null,
    keywords: {
      en: ["furniture", "chair", "table repair", "furniture thik"],
      bn: ["ফার্নিচার", "আসবাব", "চেয়ার"],
    },
  },
  {
    id: "svc-custom-shelving",
    slug: "custom-shelving",
    categorySlug: "carpentry",
    subcategorySlug: null,
    keywords: {
      en: ["shelf", "shelving", "cabinet", "almari"],
      bn: ["শেলফ", "তাক", "ক্যাবিনেট", "আলমারি"],
    },
  },
  {
    id: "svc-interior-painting",
    slug: "interior-painting",
    categorySlug: "painting",
    subcategorySlug: null,
    keywords: { en: ["paint", "wall paint", "color", "rong"], bn: ["রং", "পেইন্ট", "দেয়াল রং"] },
  },
  {
    id: "svc-home-cleaning",
    slug: "home-cleaning",
    categorySlug: "cleaning",
    subcategorySlug: "residential",
    keywords: {
      en: ["cleaning", "deep clean", "house cleaning", "porishkar"],
      bn: ["পরিষ্কার", "ঘর পরিষ্কার"],
    },
  },
  {
    id: "svc-kitchen-cleaning",
    slug: "kitchen-cleaning",
    categorySlug: "cleaning",
    subcategorySlug: "residential",
    keywords: {
      en: ["kitchen cleaning", "kitchen clean", "rannaghor porishkar"],
      bn: ["রান্নাঘর পরিষ্কার", "কিচেন ক্লিনিং"],
    },
  },
];

const catalogBySlug = new Map(serviceCatalogSeed.map((entry) => [entry.slug, entry]));

// Synchronous lookups shared with the request mock (both are the dev-only
// backend boundary), so request submission can validate offerings and catalog
// services against the same seed the discovery endpoints use. The real backend
// would enforce these as authorization and existence checks server-side.
export function findOfferingById(offeringId: string): ProviderServiceOffering | null {
  return offeringSeed.find((item) => item.id === offeringId) ?? null;
}

export function findCatalogServiceBySlug(slug: string): ServiceCatalogEntry | null {
  return catalogBySlug.get(slug) ?? null;
}

// Authoritative provider display name for a direct request's snapshot. The
// backend owns the provider record; the client never supplies the name.
export function findProviderNameById(providerId: string): string | null {
  return providerSeed.find((item) => item.id === providerId)?.name ?? null;
}

// The stored provider record. Discovery shapes (`ProviderSummary`,
// `ProviderProfile`) are derived from this plus the offerings; category
// membership is never stored here.
type ProviderSeed = {
  id: string;
  name: string;
  avatarUrl: string | null;
  primaryCategorySlug: string;
  rating: number | null;
  reviewCount: number;
  serviceAreaLabel: string;
  verified: boolean;
};

const providerSeed: ProviderSeed[] = [
  {
    id: "prov-ac-01",
    name: "Rafiqul Islam",
    avatarUrl: null,
    primaryCategorySlug: "ac-cooling",
    rating: 4.8,
    reviewCount: 126,
    serviceAreaLabel: "Dhanmondi, Dhaka",
    verified: true,
  },
  {
    id: "prov-elec-01",
    name: "Shahidul Haque",
    avatarUrl: null,
    primaryCategorySlug: "electrical",
    rating: 4.6,
    reviewCount: 83,
    serviceAreaLabel: "Mohammadpur, Dhaka",
    verified: true,
  },
  {
    id: "prov-plumb-01",
    name: "Abdul Karim",
    avatarUrl: null,
    primaryCategorySlug: "plumbing",
    rating: 4.9,
    reviewCount: 211,
    serviceAreaLabel: "Lalmatia, Dhaka",
    verified: true,
  },
  {
    id: "prov-clean-01",
    name: "Nasima Begum",
    avatarUrl: null,
    primaryCategorySlug: "cleaning",
    rating: 4.7,
    reviewCount: 64,
    serviceAreaLabel: "Dhanmondi, Dhaka",
    verified: false,
  },
  {
    id: "prov-appliance-01",
    name: "Jahangir Alam",
    avatarUrl: null,
    primaryCategorySlug: "appliance-repair",
    rating: null,
    reviewCount: 0,
    serviceAreaLabel: "Shyamoli, Dhaka",
    verified: false,
  },
  {
    id: "prov-carpentry-01",
    name: "Mizanur Rahman",
    avatarUrl: null,
    primaryCategorySlug: "carpentry",
    rating: 4.5,
    reviewCount: 37,
    serviceAreaLabel: "Kalabagan, Dhaka",
    verified: true,
  },
  {
    // A provider offering services across several categories, so discovery
    // dedup and multi-category membership are demonstrable from the seed.
    id: "prov-multi-01",
    name: "Rahim Ahmed",
    avatarUrl: null,
    primaryCategorySlug: "electrical",
    rating: 4.8,
    reviewCount: 95,
    serviceAreaLabel: "Uttara, Dhaka",
    verified: true,
  },
];

const OFFERING_TIMESTAMP = "2026-01-15T00:00:00.000Z";

function offering(input: {
  id: string;
  providerId: string;
  serviceSlug: string;
  pricingType: PricingType;
  price?: number;
  priceUnit?: PriceUnit;
  description?: string;
  active?: boolean;
}): ProviderServiceOffering {
  const catalog = catalogBySlug.get(input.serviceSlug);
  if (!catalog) {
    throw new Error(`Unknown catalog service: ${input.serviceSlug}`);
  }
  return {
    id: input.id,
    providerId: input.providerId,
    serviceSlug: input.serviceSlug,
    categorySlug: catalog.categorySlug,
    pricingType: input.pricingType,
    // A "quote" offering never carries an advertised price; "fixed"/"starting"
    // carry an exact integer-taka amount.
    price: input.pricingType === "quote" ? null : (input.price ?? null),
    priceUnit: input.pricingType === "quote" ? null : (input.priceUnit ?? null),
    description: input.description ?? null,
    active: input.active ?? true,
    createdAt: OFFERING_TIMESTAMP,
    updatedAt: OFFERING_TIMESTAMP,
  };
}

// The normalized offerings store: the single source of truth for which
// provider offers which catalog service, at what price. Provider category
// membership and discovery cards are derived from this.
const offeringSeed: ProviderServiceOffering[] = [
  offering({
    id: "off-ac-01-servicing",
    providerId: "prov-ac-01",
    serviceSlug: "ac-servicing",
    pricingType: "fixed",
    price: 600,
    priceUnit: "visit",
    description: "Full cleaning, gas check and performance tune-up for split or window units.",
  }),
  offering({
    id: "off-ac-01-repair",
    providerId: "prov-ac-01",
    serviceSlug: "ac-repair",
    pricingType: "quote",
    description: "Diagnosis and repair of cooling, compressor and electrical faults.",
  }),
  offering({
    id: "off-ac-01-install",
    providerId: "prov-ac-01",
    serviceSlug: "ac-installation",
    pricingType: "starting",
    price: 1500,
    priceUnit: "job",
  }),
  offering({
    id: "off-elec-01-wiring",
    providerId: "prov-elec-01",
    serviceSlug: "wiring",
    pricingType: "starting",
    price: 400,
    priceUnit: "visit",
    description: "Fault-finding and rewiring for outlets, boards and circuits.",
  }),
  offering({
    id: "off-elec-01-light",
    providerId: "prov-elec-01",
    serviceSlug: "light-installation",
    pricingType: "fixed",
    price: 500,
    priceUnit: "visit",
  }),
  offering({
    // Inactive: excluded from discovery and the public profile, and must not be
    // accepted into a new request.
    id: "off-elec-01-switch",
    providerId: "prov-elec-01",
    serviceSlug: "switch-repair",
    pricingType: "fixed",
    price: 300,
    priceUnit: "visit",
    active: false,
  }),
  offering({
    id: "off-plumb-01-leak",
    providerId: "prov-plumb-01",
    serviceSlug: "leak-repair",
    pricingType: "fixed",
    price: 500,
    priceUnit: "visit",
    description: "Locate and repair pipe and tap leaks.",
  }),
  offering({
    id: "off-plumb-01-tap",
    providerId: "prov-plumb-01",
    serviceSlug: "tap-installation",
    pricingType: "starting",
    price: 350,
    priceUnit: "visit",
  }),
  offering({
    id: "off-clean-01-home",
    providerId: "prov-clean-01",
    serviceSlug: "home-cleaning",
    pricingType: "starting",
    price: 1200,
    priceUnit: "job",
  }),
  offering({
    id: "off-clean-01-kitchen",
    providerId: "prov-clean-01",
    serviceSlug: "kitchen-cleaning",
    pricingType: "fixed",
    price: 800,
    priceUnit: "job",
  }),
  offering({
    id: "off-appliance-01-fridge",
    providerId: "prov-appliance-01",
    serviceSlug: "refrigerator-repair",
    pricingType: "quote",
  }),
  offering({
    id: "off-appliance-01-washer",
    providerId: "prov-appliance-01",
    serviceSlug: "washing-machine-repair",
    pricingType: "quote",
  }),
  offering({
    id: "off-carp-01-furniture",
    providerId: "prov-carpentry-01",
    serviceSlug: "furniture-repair",
    pricingType: "starting",
    price: 350,
    priceUnit: "hour",
    description: "Repair and restoration of wooden furniture and fittings.",
  }),
  offering({
    id: "off-carp-01-shelving",
    providerId: "prov-carpentry-01",
    serviceSlug: "custom-shelving",
    pricingType: "quote",
  }),
  offering({
    id: "off-multi-01-wiring",
    providerId: "prov-multi-01",
    serviceSlug: "wiring",
    pricingType: "starting",
    price: 450,
    priceUnit: "visit",
  }),
  offering({
    id: "off-multi-01-switch",
    providerId: "prov-multi-01",
    serviceSlug: "switch-repair",
    pricingType: "fixed",
    price: 300,
    priceUnit: "visit",
  }),
  offering({
    id: "off-multi-01-ac-servicing",
    providerId: "prov-multi-01",
    serviceSlug: "ac-servicing",
    pricingType: "fixed",
    price: 700,
    priceUnit: "visit",
  }),
  offering({
    id: "off-multi-01-ac-install",
    providerId: "prov-multi-01",
    serviceSlug: "ac-installation",
    pricingType: "starting",
    price: 1600,
    priceUnit: "job",
  }),
  offering({
    id: "off-multi-01-fridge",
    providerId: "prov-multi-01",
    serviceSlug: "refrigerator-repair",
    pricingType: "quote",
  }),
  offering({
    id: "off-multi-01-washer",
    providerId: "prov-multi-01",
    serviceSlug: "washing-machine-repair",
    pricingType: "quote",
  }),
];

// Extra public profile detail keyed by provider id, merged with the derived
// summary by getProvider. Providers omitted here fall back to empty profile
// detail (no about, no reviews) so the page's empty states are exercised and
// nothing is fabricated for them. Offerings are not seeded here — they come
// from the normalized offerings store.
type ProviderDetailSeed = {
  about: string;
  experienceYears: number | null;
  serviceAreas: string[];
  reviews: ProviderReview[];
  availabilityNote: string | null;
};

const providerDetailSeed: Record<string, ProviderDetailSeed> = {
  "prov-ac-01": {
    about:
      "Air conditioning specialist with over a decade of servicing split and window units across Dhaka. Fast diagnostics, genuine parts, and a workmanship guarantee.",
    experienceYears: 11,
    serviceAreas: ["Dhanmondi, Dhaka", "Lalmatia, Dhaka", "Mohammadpur, Dhaka"],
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
  "prov-multi-01": {
    about:
      "Multi-skilled technician offering electrical, air conditioning and appliance work across north Dhaka. One call for wiring, AC and fridge or washing-machine repairs.",
    experienceYears: 9,
    serviceAreas: ["Uttara, Dhaka", "Airport, Dhaka"],
    reviews: [
      {
        id: "rev-multi-1",
        reviewerName: "Farhana K.",
        rating: 5,
        comment: "Rewired two rooms and serviced the AC in one visit. Very capable.",
        createdAt: "2026-12-10",
      },
    ],
    availabilityNote: "Usually available within 48 hours",
  },
};

const PORTFOLIO_TIMESTAMP = "2026-02-01T00:00:00.000Z";

// Stored portfolio items keyed by provider. These carry remote placeholder
// media URLs for development; the real backend serves object-storage URLs and
// generates the thumbnails. `offeringId` optionally associates an item with one
// of the provider's offerings so the gallery can show work relevant to a
// service while a general portfolio still exists; `serviceSlug`/`categorySlug`
// are resolved from that offering by `shapePortfolio`, never stored twice.
// Non-published items are present to prove they are filtered out for seekers.
type PortfolioItemSeed = {
  id: string;
  offeringId: string | null;
  mediaType: ProviderPortfolioItem["mediaType"];
  mediaUrl: string;
  thumbnailUrl: string;
  title: string | null;
  description: string | null;
  displayOrder: number;
  status: "draft" | "published" | "hidden";
};

// Interim CC0 stock photography (see `src/lib/photography.ts`) stands in for
// provider-uploaded work so the dev gallery shows realistic media without
// shipping any real provider's work. The real backend serves object-storage
// URLs and generated thumbnails instead.
function stockImage(name: PhotoName): { mediaUrl: string; thumbnailUrl: string } {
  return { mediaUrl: photos[name].src, thumbnailUrl: photos[name].srcSmall };
}

// A small public sample clip (W3C-hosted) stands in for a provider-uploaded
// video; it is widely used for demos and serves with permissive headers.
const PLACEHOLDER_VIDEO_URL = "https://media.w3.org/2010/05/sintel/trailer.mp4";

const portfolioSeed: Record<string, PortfolioItemSeed[]> = {
  "prov-ac-01": [
    {
      id: "pf-ac-01-1",
      offeringId: "off-ac-01-servicing",
      mediaType: "image",
      ...stockImage("workwear-tools"),
      title: "Split unit deep clean",
      description: "Indoor coil and blower cleaning for a Dhanmondi apartment.",
      displayOrder: 1,
      status: "published",
    },
    {
      id: "pf-ac-01-2",
      offeringId: "off-ac-01-install",
      mediaType: "image",
      ...stockImage("tool-wall"),
      title: "New split installation",
      description: null,
      displayOrder: 2,
      status: "published",
    },
    {
      id: "pf-ac-01-3",
      // A general-portfolio item not tied to any one offering.
      offeringId: null,
      mediaType: "video",
      mediaUrl: PLACEHOLDER_VIDEO_URL,
      thumbnailUrl: stockImage("workbench-drill").thumbnailUrl,
      title: "On-site tune-up walkthrough",
      description: "A short clip of a performance tune-up on a window unit.",
      displayOrder: 3,
      status: "published",
    },
    {
      id: "pf-ac-01-draft",
      // Draft: must never reach a seeker.
      offeringId: "off-ac-01-repair",
      mediaType: "image",
      ...stockImage("room-renovation"),
      title: "Unlisted draft",
      description: null,
      displayOrder: 4,
      status: "draft",
    },
  ],
  "prov-multi-01": [
    {
      id: "pf-multi-01-1",
      offeringId: "off-multi-01-wiring",
      mediaType: "image",
      ...stockImage("electrical-panel"),
      title: "Distribution board rewire",
      description: "Replaced and labelled circuits for a two-bedroom flat in Uttara.",
      displayOrder: 1,
      status: "published",
    },
    {
      id: "pf-multi-01-2",
      offeringId: "off-multi-01-ac-servicing",
      mediaType: "image",
      ...stockImage("electrical-breakers"),
      title: "AC servicing in progress",
      description: null,
      displayOrder: 2,
      status: "published",
    },
    {
      id: "pf-multi-01-hidden",
      // Hidden: provider has taken it down; never shown to a seeker.
      offeringId: null,
      mediaType: "image",
      ...stockImage("paint-roller"),
      title: "Hidden item",
      description: null,
      displayOrder: 3,
      status: "hidden",
    },
  ],
  "prov-elec-01": [
    {
      id: "pf-elec-01-1",
      offeringId: "off-elec-01-wiring",
      mediaType: "image",
      ...stockImage("electrician-panel"),
      title: "Consumer unit upgrade",
      description: "Replaced an ageing fuse box with a labelled breaker panel.",
      displayOrder: 1,
      status: "published",
    },
    {
      id: "pf-elec-01-2",
      offeringId: "off-elec-01-wiring",
      mediaType: "image",
      ...stockImage("electrician-wiring"),
      title: "Concealed wiring for a new room",
      description: null,
      displayOrder: 2,
      status: "published",
    },
    {
      id: "pf-elec-01-3",
      offeringId: "off-elec-01-switch",
      mediaType: "image",
      ...stockImage("electrician-outlet"),
      title: "Socket and switch replacement",
      description: null,
      displayOrder: 3,
      status: "published",
    },
  ],
  "prov-clean-01": [
    {
      id: "pf-clean-01-1",
      offeringId: "off-clean-01-home",
      mediaType: "image",
      ...stockImage("floor-mopping"),
      title: "Move-out deep clean",
      description: "Full-flat clean before handover, floors and fittings included.",
      displayOrder: 1,
      status: "published",
    },
    {
      id: "pf-clean-01-2",
      offeringId: "off-clean-01-home",
      mediaType: "image",
      ...stockImage("bathroom-sink"),
      title: "Bathroom descaling",
      description: null,
      displayOrder: 2,
      status: "published",
    },
  ],
  "prov-appliance-01": [
    {
      id: "pf-appliance-01-1",
      offeringId: "off-appliance-01-washer",
      mediaType: "image",
      ...stockImage("washing-machine"),
      title: "Front-loader drum bearing repair",
      description: null,
      displayOrder: 1,
      status: "published",
    },
  ],
  "prov-carpentry-01": [
    {
      id: "pf-carp-01-1",
      offeringId: "off-carp-01-shelving",
      mediaType: "image",
      ...stockImage("woodworker-bench"),
      title: "Built-in bookshelf",
      description: "Measured, cut and fitted floor-to-ceiling shelving.",
      displayOrder: 1,
      status: "published",
    },
    {
      id: "pf-carp-01-2",
      offeringId: "off-carp-01-furniture",
      mediaType: "image",
      ...stockImage("hand-plane"),
      title: "Restoring a teak door",
      description: null,
      displayOrder: 2,
      status: "published",
    },
    {
      id: "pf-carp-01-3",
      offeringId: "off-carp-01-furniture",
      mediaType: "image",
      ...stockImage("carpenter-hands"),
      title: "Hand-finished table edge",
      description: null,
      displayOrder: 3,
      status: "published",
    },
  ],
};

// Shape a provider's stored portfolio into the seeker-facing list: keep only
// published items, resolve the associated offering's service/category for
// display, and order by `displayOrder`. The real backend applies the same
// published-only visibility rule server-side.
function shapePortfolio(providerId: string): ProviderPortfolioItem[] {
  const items = portfolioSeed[providerId] ?? [];
  return items
    .filter((item) => item.status === "published")
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((item) => {
      const linkedOffering = item.offeringId ? findOfferingById(item.offeringId) : null;
      return {
        id: item.id,
        providerId,
        offeringId: item.offeringId,
        serviceSlug: linkedOffering?.serviceSlug ?? null,
        categorySlug: linkedOffering?.categorySlug ?? null,
        mediaType: item.mediaType,
        mediaUrl: item.mediaUrl,
        thumbnailUrl: item.thumbnailUrl,
        title: item.title,
        description: item.description,
        displayOrder: item.displayOrder,
        createdAt: PORTFOLIO_TIMESTAMP,
        updatedAt: PORTFOLIO_TIMESTAMP,
      };
    });
}

const WORK_HIGHLIGHT_LIMIT = 8;

type MockSeekerServiceOptions = {
  delay?: number;
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

// A provider's active (discoverable, requestable) offerings. Inactive offerings
// never reach discovery, the public profile, or a new request.
function activeOfferingsFor(providerId: string): ProviderServiceOffering[] {
  return offeringSeed.filter((item) => item.providerId === providerId && item.active);
}

// Category membership derived from active offerings, ordered by the category
// seed so a provider's categories render in a stable, predictable order.
function categorySlugsFrom(offerings: ProviderServiceOffering[]): string[] {
  const slugs = new Set(offerings.map((item) => item.categorySlug));
  return Array.from(slugs).sort(
    (a, b) =>
      (categoryOrder.get(a) ?? Number.MAX_SAFE_INTEGER) -
      (categoryOrder.get(b) ?? Number.MAX_SAFE_INTEGER),
  );
}

function toCardOffering(item: ProviderServiceOffering): ProviderCardOffering {
  return {
    id: item.id,
    serviceSlug: item.serviceSlug,
    categorySlug: item.categorySlug,
    pricingType: item.pricingType,
    price: item.price,
    priceUnit: item.priceUnit,
  };
}

function summaryBase(provider: ProviderSeed): Omit<ProviderSummary, "offerings"> {
  return {
    id: provider.id,
    name: provider.name,
    avatarUrl: provider.avatarUrl,
    primaryCategorySlug: provider.primaryCategorySlug,
    categorySlugs: categorySlugsFrom(activeOfferingsFor(provider.id)),
    rating: provider.rating,
    reviewCount: provider.reviewCount,
    serviceAreaLabel: provider.serviceAreaLabel,
    verified: provider.verified,
  };
}

// Builds a discovery summary for a provider. `contextCategories` limits the
// card's offerings to the matching category on a category result, so a card
// never shows unrelated services; without it, all active offerings are shown.
function toSummary(provider: ProviderSeed, contextCategories?: string[]): ProviderSummary {
  const active = activeOfferingsFor(provider.id);
  const context =
    contextCategories && contextCategories.length > 0
      ? active.filter((item) => contextCategories.includes(item.categorySlug))
      : active;
  return { ...summaryBase(provider), offerings: context.map(toCardOffering) };
}

// Representative client-side discovery. A real backend would run this as an
// indexed, paginated query (including proximity for "nearest"); the mock
// approximates it over the seed and never computes distance from private
// coordinates. Providers are the unit of iteration, so a provider matching
// through several offerings still appears exactly once.
function searchProviders(filters: SearchFilters): ProviderSummary[] {
  const query = filters.query?.trim().toLowerCase();
  // Case-insensitive match against the provider's public service-area label.
  // Chips pass a full label (e.g. "Dhanmondi, Dhaka") for a precise match; a
  // broader fragment (e.g. "Dhaka") intentionally matches every provider in
  // that city. This is representative area matching only — never proximity.
  const area = filters.area?.trim().toLowerCase();
  const categories = filters.category?.length ? filters.category : undefined;

  const matched = providerSeed.filter((provider) => {
    const active = activeOfferingsFor(provider.id);
    // A provider with nothing active to offer is not discoverable.
    if (active.length === 0) {
      return false;
    }

    // Category membership is derived: match providers with an active offering
    // in any selected category.
    if (categories && !active.some((item) => categories.includes(item.categorySlug))) {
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
      // Search both the provider and their services: name, derived category
      // slugs, and the catalog slugs of their active offerings.
      const haystack = [
        provider.name,
        ...categorySlugsFrom(active),
        ...active.map((item) => item.serviceSlug),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  const summaries = matched.map((provider) => toSummary(provider, categories));

  if (filters.sort === "rating") {
    return [...summaries].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  }

  // "nearest" would rank by backend proximity; without coordinates the mock
  // preserves the representative order. "relevance" also keeps seed order.
  return summaries;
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

    async listCatalogServices(signal) {
      await wait(signal);
      return clone(serviceCatalogSeed);
    },

    async listServiceAreas(signal) {
      await wait(signal);
      // Derive distinct public areas with real provider counts from the seed,
      // deduplicated by a normalized key while keeping one display label. Only
      // providers with active offerings count toward coverage. A real backend
      // would return the actual coverage catalog from a spatial index over
      // public service areas, never from private residential coordinates.
      const byArea = new Map<string, ServiceArea>();

      for (const provider of providerSeed) {
        if (activeOfferingsFor(provider.id).length === 0) {
          continue;
        }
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
      // representative set unchanged, one card per provider.
      return providerSeed
        .filter((provider) => activeOfferingsFor(provider.id).length > 0)
        .map((provider) => toSummary(provider));
    },

    async listWorkHighlights(signal) {
      await wait(signal);
      // A real backend would curate or rank published work server-side. The
      // mock round-robins published photos across providers so no single
      // provider dominates, attributing each item to its provider.
      const perProvider = providerSeed
        .filter((provider) => activeOfferingsFor(provider.id).length > 0)
        .map((provider) =>
          shapePortfolio(provider.id)
            .filter((item) => item.mediaType === "image")
            .map((item): WorkHighlight => ({ ...item, providerName: provider.name })),
        );
      const highlights: WorkHighlight[] = [];
      for (let round = 0; highlights.length < WORK_HIGHLIGHT_LIMIT; round += 1) {
        const batch = perProvider.flatMap((items) => (items[round] ? [items[round]] : []));
        if (batch.length === 0) {
          break;
        }
        highlights.push(...batch);
      }
      return clone(highlights.slice(0, WORK_HIGHLIGHT_LIMIT));
    },

    async getProvider(providerId, signal) {
      await wait(signal);
      const provider = providerSeed.find((item) => item.id === providerId);

      if (!provider) {
        return null;
      }

      const detail = providerDetailSeed[providerId];
      const profile: ProviderProfile = {
        ...summaryBase(provider),
        about: detail?.about ?? "",
        experienceYears: detail?.experienceYears ?? null,
        serviceAreas: detail?.serviceAreas ?? [provider.serviceAreaLabel],
        offerings: activeOfferingsFor(providerId),
        portfolio: shapePortfolio(providerId),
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
        providers: searchProviders(filters),
      };
      return results;
    },

    async matchProviders({ serviceSlugs, area }, signal) {
      await wait(signal);
      // Deduplicate requested services, preserving the order they were
      // selected so matched services render predictably.
      const requested = Array.from(new Set(serviceSlugs));
      const requestedSet = new Set(requested);
      const areaQuery = area?.trim().toLowerCase();

      const fullMatches: ProviderMatch[] = [];
      const partialMatches: ProviderMatch[] = [];
      // Requested services offered by at least one eligible provider; the
      // remainder are genuinely unmatched and must be surfaced, not dropped.
      const covered = new Set<string>();

      for (const provider of providerSeed) {
        if (areaQuery && !provider.serviceAreaLabel.toLowerCase().includes(areaQuery)) {
          continue;
        }

        const matchedOfferings = activeOfferingsFor(provider.id).filter((item) =>
          requestedSet.has(item.serviceSlug),
        );
        if (matchedOfferings.length === 0) {
          continue;
        }

        const matchedSlugs = requested.filter((slug) =>
          matchedOfferings.some((item) => item.serviceSlug === slug),
        );
        for (const slug of matchedSlugs) {
          covered.add(slug);
        }

        const match: ProviderMatch = {
          provider: { ...summaryBase(provider), offerings: matchedOfferings.map(toCardOffering) },
          matchedServiceSlugs: matchedSlugs,
          coversAll: matchedSlugs.length === requested.length,
        };
        (match.coversAll ? fullMatches : partialMatches).push(match);
      }

      const byRating = (a: ProviderMatch, b: ProviderMatch) =>
        (b.provider.rating ?? -1) - (a.provider.rating ?? -1);
      // Prioritize providers that offer everything; among partial matches,
      // prefer those covering the most of the request.
      fullMatches.sort(byRating);
      partialMatches.sort(
        (a, b) => b.matchedServiceSlugs.length - a.matchedServiceSlugs.length || byRating(a, b),
      );

      return {
        requestedServiceSlugs: requested,
        fullMatches,
        partialMatches,
        unmatchedServiceSlugs: requested.filter((slug) => !covered.has(slug)),
      };
    },

    async listSavedProviderIds(signal) {
      await wait(signal);
      return Array.from(savedIds);
    },

    async listSavedProviders(signal) {
      await wait(signal);
      return providerSeed
        .filter((provider) => savedIds.has(provider.id))
        .map((provider) => toSummary(provider));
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
    listCatalogServices: unavailable,
    listServiceAreas: unavailable,
    listNearbyProviders: unavailable,
    listWorkHighlights: unavailable,
    getProvider: unavailable,
    search: unavailable,
    matchProviders: unavailable,
    listSavedProviderIds: unavailable,
    listSavedProviders: unavailable,
    setProviderSaved: unavailable,
  };
}

export const seekerService: SeekerService = import.meta.env.PROD
  ? createUnavailableSeekerService()
  : createMockSeekerService();
