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

// How a provider prices one offering. Explicit, rather than inferring intent
// from a nullable price: "fixed" and "starting" carry an exact integer-taka
// `price`; "quote" has no advertised price and `price` is always null.
export type PricingType = "fixed" | "starting" | "quote";

// Locale-keyed free-text search aids for a catalog service: colloquial names,
// Banglish spellings, and common synonyms a seeker might type. Never shown as
// UI; used only to match a query to a service. Backend-owned in production (the
// search index), simulated here in the mock.
export type ServiceSearchKeywords = {
  en: string[];
  bn: string[];
};

// A shared catalog service. One catalog entry can be offered by many providers;
// one category contains many services. Like categories, the display name is
// localized via i18n (`seeker:services.items.<slug>`) rather than stored in one
// language, so no single-language production catalog is fabricated here.
// `subcategorySlug` is an optional second taxonomy level (localized via
// `seeker:subcategories.items.<slug>`), null when the category has no
// subdivision; it lets the selector group long categories as the catalog grows.
export type ServiceCatalogEntry = {
  id: string;
  slug: string;
  categorySlug: string;
  subcategorySlug: string | null;
  keywords: ServiceSearchKeywords;
};

// A provider's offering of a catalog service. Pricing is defined per offering,
// never once for the whole provider. `price` is an exact integer taka amount
// for "fixed"/"starting" and null for "quote". An inactive offering is not
// discoverable and must not be accepted into a new request (enforced at the
// backend boundary). The catalog `serviceSlug` is the normalized link; the
// denormalized `categorySlug` is the catalog entry's category, carried for
// grouping and filtering — it is catalog-derived, not provider-authored.
export type ProviderServiceOffering = {
  id: string;
  providerId: string;
  serviceSlug: string;
  categorySlug: string;
  pricingType: PricingType;
  price: number | null;
  priceUnit: PriceUnit | null;
  description: string | null;
  active: boolean;
  // ISO-8601 timestamps.
  createdAt: string;
  updatedAt: string;
};

// The slice of an offering a discovery card needs to render pricing. The
// service name resolves from `serviceSlug` via i18n; nothing here is derived
// from ratings or reviews.
export type ProviderCardOffering = {
  id: string;
  serviceSlug: string;
  categorySlug: string;
  pricingType: PricingType;
  price: number | null;
  priceUnit: PriceUnit | null;
};

// A provider as shown on discovery cards. Only publicly shareable fields:
// service-area label, never a private home coordinate. `rating` is null until a
// provider has reviews. A provider offers services across one or more
// categories: `categorySlugs` is derived from the provider's active offerings,
// and `primaryCategorySlug` drives visual theming only (cover art, accent,
// icon) — it is not the provider's sole category. `offerings` are the active
// offerings relevant to the current result context (only the matching category
// on a category result, a representative few otherwise), so a card never shows
// unrelated services and the provider appears once regardless of how many
// services matched.
export type ProviderSummary = {
  id: string;
  name: string;
  avatarUrl: string | null;
  primaryCategorySlug: string;
  categorySlugs: string[];
  rating: number | null;
  reviewCount: number;
  serviceAreaLabel: string;
  verified: boolean;
  offerings: ProviderCardOffering[];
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

export type PortfolioMediaType = "image" | "video";

// Lifecycle of a portfolio item. Only "published" items are ever returned to a
// seeker; "draft" and "hidden" are provider-private and filtered out at the
// backend boundary (simulated in the mock). The real backend must also enforce
// that a provider can only read/manage their own items.
export type PortfolioItemStatus = "draft" | "published" | "hidden";

// A single piece of a provider's work portfolio (gallery). A provider owns many
// items; an item is optionally associated with one of the provider's service
// offerings (`offeringId`) so a customer can see work relevant to a particular
// service while a general portfolio still exists. `serviceSlug`/`categorySlug`
// are resolved from that offering for display and filtering — they are not an
// independent association. `mediaUrl` and `thumbnailUrl` are opaque URLs the
// backend would serve from object storage (never the app database); for a
// video, `thumbnailUrl` is a poster image so the gallery never auto-loads every
// video. The seeker-facing shape carries only `published` items; upload,
// validation (type/size/duration), optimized thumbnails, lazy delivery and
// ownership are backend concerns documented as gaps.
export type ProviderPortfolioItem = {
  id: string;
  providerId: string;
  offeringId: string | null;
  serviceSlug: string | null;
  categorySlug: string | null;
  mediaType: PortfolioMediaType;
  mediaUrl: string;
  thumbnailUrl: string;
  title: string | null;
  description: string | null;
  displayOrder: number;
  // ISO-8601 timestamps.
  createdAt: string;
  updatedAt: string;
};

export type WorkHighlight = ProviderPortfolioItem & { providerName: string };

// The public-facing provider profile customers see. Extends the summary with
// only publicly shareable detail; it never exposes private residential
// coordinates — coverage is a list of public service-area labels. The profile
// carries the provider's full active offerings (replacing the summary's
// context-limited card offerings) so the page can group them by category.
// `portfolio` holds only the provider's published gallery items, ordered by
// `displayOrder`; an empty list means the gallery section is hidden.
export type ProviderProfile = Omit<ProviderSummary, "offerings"> & {
  about: string;
  experienceYears: number | null;
  serviceAreas: string[];
  offerings: ProviderServiceOffering[];
  portfolio: ProviderPortfolioItem[];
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

// A provider matched to an open request's selected services. `offerings` is
// limited to the requested services the provider actually offers, and
// `matchedServiceSlugs` lists those services in the order they were requested.
// `coversAll` is true only when the provider offers every requested service.
export type ProviderMatch = {
  provider: ProviderSummary;
  matchedServiceSlugs: string[];
  coversAll: boolean;
};

// The result of matching providers to an open request's selected services.
// Full matches (a single provider offering everything) are prioritized for the
// MVP's one-request-one-provider model; partial matches back the "split into
// separate requests" suggestion when no single provider covers the combination.
// `unmatchedServiceSlugs` are requested services no eligible provider offers at
// all — surfaced, never silently dropped.
export type ProviderMatchResult = {
  requestedServiceSlugs: string[];
  fullMatches: ProviderMatch[];
  partialMatches: ProviderMatch[];
  unmatchedServiceSlugs: string[];
};

export type SeekerService = {
  listCategories(signal?: AbortSignal): Promise<ServiceCategory[]>;
  getCategory(slug: string, signal?: AbortSignal): Promise<ServiceCategory | null>;
  // The shared service catalog, for the open-request service selector. Display
  // names resolve from `seeker:services.items.<slug>` via i18n.
  listCatalogServices(signal?: AbortSignal): Promise<ServiceCatalogEntry[]>;
  // Distinct public service areas with real provider counts, for the discovery
  // hub's "browse by area" entry points. The real backend supplies the actual
  // coverage set; this stays unavailable in production until it does.
  listServiceAreas(signal?: AbortSignal): Promise<ServiceArea[]>;
  listNearbyProviders(
    input: { location: SeekerLocation | null },
    signal?: AbortSignal,
  ): Promise<ProviderSummary[]>;
  // Published portfolio photos across providers, each attributed to its
  // provider, for the public work gallery.
  listWorkHighlights(signal?: AbortSignal): Promise<WorkHighlight[]>;
  getProvider(providerId: string, signal?: AbortSignal): Promise<ProviderProfile | null>;
  search(filters: SearchFilters, signal?: AbortSignal): Promise<SearchResults>;
  // Matches providers to an open request's selected services (and optional
  // public area), prioritizing providers that offer the whole combination.
  // Location-aware only over public area labels; never over private
  // coordinates.
  matchProviders(
    input: { serviceSlugs: string[]; area?: string },
    signal?: AbortSignal,
  ): Promise<ProviderMatchResult>;
  // Persisted saved-provider state. Ids are the source of truth for the saved
  // toggle; the full summaries back the saved-providers page. `setProviderSaved`
  // is idempotent and returns the updated id set, so repeated save/unsave taps
  // are safe and never create duplicates.
  listSavedProviderIds(signal?: AbortSignal): Promise<string[]>;
  listSavedProviders(signal?: AbortSignal): Promise<ProviderSummary[]>;
  setProviderSaved(providerId: string, saved: boolean, signal?: AbortSignal): Promise<string[]>;
};
