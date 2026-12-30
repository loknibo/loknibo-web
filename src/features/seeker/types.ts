// The seeker marketplace domain. No approved backend contract exists in this
// repository yet, so these client-side shapes live behind the unimplemented
// backend boundary in `services/mock-seeker-service`. That mock is the single
// place that fabricates representative development data; everything else
// consumes these types, so swapping in the real API only touches that file.
// None of this is a canonical server representation or a production catalog.

// A service location the seeker is discovering against. Deliberately distinct
// from the account's saved address: changing it only affects discovery results
// and is never written back to the profile unless the user explicitly saves it.
export type SeekerLocation = {
  // A human-readable area label, e.g. "Dhanmondi, Dhaka". Public and safe to
  // display; never a private residential coordinate.
  label: string;
  source: "saved" | "manual";
};

// A category is identified by a stable slug. Its display name is localized via
// i18n (`seeker:categories.items.<slug>`) rather than stored in one language,
// so no single-language production catalog is fabricated here.
export type ServiceCategory = {
  id: string;
  slug: string;
  // Representative count of providers/services in the category. Optional in the
  // contract; the real backend supplies the actual figure.
  serviceCount: number;
};

export type PriceUnit = "visit" | "hour" | "job";

// A provider as shown on discovery cards. Only publicly shareable fields:
// service-area label, never a private home coordinate. `rating` is null until a
// provider has reviews, and `startingPrice` is null when the provider quotes
// per request rather than advertising a starting price.
export type ProviderSummary = {
  id: string;
  name: string;
  avatarUrl: string | null;
  categorySlug: string;
  rating: number | null;
  reviewCount: number;
  serviceAreaLabel: string;
  startingPrice: number | null;
  priceUnit: PriceUnit | null;
  verified: boolean;
  // Provider-supplied names of the services shown on the discovery card. These
  // are representative service names, not category translations and not derived
  // from ratings or prices; a provider with no listed services has an empty list.
  servicePreview: string[];
};

// A service a provider offers. `price` is null when the provider quotes per
// request rather than advertising a rate.
export type ProviderServiceOffering = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  priceUnit: PriceUnit | null;
};

// A genuine stored review. Never fabricated: providers without reviews have an
// empty list and a null rating on their summary.
export type ProviderReview = {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  // ISO-8601 date.
  createdAt: string;
};

// The public-facing provider profile customers see. Extends the summary with
// only publicly shareable detail; it never exposes private residential
// coordinates — coverage is a list of public service-area labels.
export type ProviderProfile = ProviderSummary & {
  about: string;
  experienceYears: number | null;
  serviceAreas: string[];
  services: ProviderServiceOffering[];
  reviews: ProviderReview[];
  // Present only when the backend exposes availability; never inferred from
  // account status.
  availabilityNote: string | null;
};

export type SearchSort = "relevance" | "rating" | "nearest";

// A public service area a provider covers, with a real count of distinct
// providers that list it. Derived only from the public `serviceAreaLabel`
// values; never from private coordinates, and never fabricated.
export type ServiceArea = {
  // Full public label, e.g. "Dhanmondi, Dhaka". Used both for display (split on
  // the comma) and as the `area` discovery filter value.
  label: string;
  count: number;
};

// Discovery filters. All optional; omitted fields do not constrain results.
// URL search params are the source of truth for these (see features/seeker/
// search.ts), so a filtered result is always shareable and back/forward safe.
export type SearchFilters = {
  query?: string;
  // One or more category slugs; a provider matches when its category is in the
  // list. Empty or omitted means no category constraint.
  category?: string[];
  // Public service-area label to match against each provider's
  // `serviceAreaLabel`. Honest location filtering over public areas only; the
  // mock cannot and does not compute real proximity or distance.
  area?: string;
  minRating?: number;
  verifiedOnly?: boolean;
  sort?: SearchSort;
};

export type SearchResults = {
  // Categories whose name matches the query, surfaced as quick entry points.
  categories: ServiceCategory[];
  providers: ProviderSummary[];
};

export type SeekerService = {
  listCategories(signal?: AbortSignal): Promise<ServiceCategory[]>;
  getCategory(slug: string, signal?: AbortSignal): Promise<ServiceCategory | null>;
  // Distinct public service areas with real provider counts, for the discovery
  // hub's "browse by area" entry points. The real backend supplies the actual
  // coverage set; this stays unavailable in production until it does.
  listServiceAreas(signal?: AbortSignal): Promise<ServiceArea[]>;
  listNearbyProviders(
    input: { location: SeekerLocation | null },
    signal?: AbortSignal,
  ): Promise<ProviderSummary[]>;
  getProvider(providerId: string, signal?: AbortSignal): Promise<ProviderProfile | null>;
  search(filters: SearchFilters, signal?: AbortSignal): Promise<SearchResults>;
  // Persisted saved-provider state. Ids are the source of truth for the saved
  // toggle; the full summaries back the saved-providers page. `setProviderSaved`
  // is idempotent and returns the updated id set, so repeated save/unsave taps
  // are safe and never create duplicates.
  listSavedProviderIds(signal?: AbortSignal): Promise<string[]>;
  listSavedProviders(signal?: AbortSignal): Promise<ProviderSummary[]>;
  setProviderSaved(providerId: string, saved: boolean, signal?: AbortSignal): Promise<string[]>;
};
