// The provider-gig domain. Like the rest of the provider workspace this lives
// behind an unimplemented backend boundary (see `mock-gig-service`); these are
// client-side shapes, not a canonical server representation. A gig is one
// independently offered service: a provider owns many gigs, and publishing or
// pausing one never affects another.

import type { PriceUnit, PricingType } from "@/features/seeker/types";

export type GigStatus = "draft" | "published" | "paused" | "archived";

// Provider-local pricing, richer than the seeker's public 3-type enum. It is
// mapped down to the seeker `PricingType`/`PriceUnit` for public discovery (see
// `toSeekerPricing`) rather than widening the shared enum.
export type GigPricingModel =
  "fixed" | "starting" | "hourly" | "per_unit" | "per_sqft" | "inspection" | "quote" | "negotiable";

export type GigPriceUnit = "job" | "hour" | "unit" | "sqft" | "visit";

// A model that carries an advertised amount. "quote"/"negotiable" do not.
export const PRICED_MODELS: readonly GigPricingModel[] = [
  "fixed",
  "starting",
  "hourly",
  "per_unit",
  "per_sqft",
  "inspection",
];

export function isPricedModel(model: GigPricingModel): boolean {
  return PRICED_MODELS.includes(model);
}

// The natural unit for a model, used to default the unit selector.
export function defaultUnitForModel(model: GigPricingModel): GigPriceUnit | null {
  switch (model) {
    case "hourly":
      return "hour";
    case "per_unit":
      return "unit";
    case "per_sqft":
      return "sqft";
    case "inspection":
      return "visit";
    case "fixed":
    case "starting":
      return "job";
    default:
      return null;
  }
}

export type GigPricingVariant = {
  id: string;
  name: string;
  description: string | null;
  amount: number;
  unit: GigPriceUnit | null;
};

export type GigAdditionalChargeKind = "optional" | "conditional";

export type GigAdditionalCharge = {
  id: string;
  name: string;
  amount: number;
  // Whether the charge always applies under its condition or is optional. The
  // provider states this explicitly so a quotation is never implied as final.
  kind: GigAdditionalChargeKind;
  note: string | null;
};

// A media item. In the mock an image is held as a data URL (no upload endpoint
// exists; real object-storage upload, validation and optimized delivery are
// documented backend gaps). Video is out of scope for this phase.
export type GigMedia = {
  id: string;
  dataUrl: string;
  name: string;
};

export type GigAvailabilityMode = "inherit" | "custom";

export type ProviderGig = {
  id: string;
  serviceSlug: string;
  categorySlug: string;
  subcategorySlug: string | null;
  title: string;
  shortDescription: string;
  description: string;
  included: string | null;
  excluded: string | null;
  pricingModel: GigPricingModel;
  price: number | null;
  priceUnit: GigPriceUnit | null;
  variants: GigPricingVariant[];
  additionalCharges: GigAdditionalCharge[];
  media: GigMedia[];
  coverMediaId: string | null;
  serviceAreas: string[];
  // Gig-level availability is a Phase 3 concern; a gig inherits account defaults
  // until an override is configured there.
  availabilityMode: GigAvailabilityMode;
  status: GigStatus;
  // ISO-8601 timestamps.
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

// Everything the client authors for a gig. Status, timestamps and id are
// service-owned. Category/subcategory are derived from the chosen catalog
// service by the service boundary, so the client cannot mislabel a gig. The
// cover image is held in `media` as a data URL (the mock stand-in for object
// storage — see `GigMedia`); `coverMediaId` points at the entry used as the
// card/detail banner. Real upload, validation and optimized delivery remain
// documented backend gaps.
export type GigDraftInput = {
  serviceSlug: string;
  title: string;
  shortDescription: string;
  description: string;
  included: string | null;
  excluded: string | null;
  pricingModel: GigPricingModel;
  price: number | null;
  priceUnit: GigPriceUnit | null;
  variants: GigPricingVariant[];
  additionalCharges: GigAdditionalCharge[];
  media: GigMedia[];
  coverMediaId: string | null;
  serviceAreas: string[];
  availabilityMode: GigAvailabilityMode;
};

// The lowest advertised amount across the base price and any variants, for the
// card's "from" label. Null when the model carries no amount.
export function gigStartingPrice(
  gig: Pick<ProviderGig, "pricingModel" | "price" | "variants">,
): number | null {
  if (!isPricedModel(gig.pricingModel)) {
    return null;
  }
  const amounts = [
    ...(gig.price !== null ? [gig.price] : []),
    ...gig.variants.map((variant) => variant.amount),
  ].filter((amount) => Number.isFinite(amount));

  return amounts.length > 0 ? Math.min(...amounts) : null;
}

// Projects provider-local pricing onto the seeker's public pricing type, used
// when a published gig surfaces in discovery (wired in a later phase). Priced
// models become a "from" amount; quote/negotiable carry no advertised price.
export function toSeekerPricing(
  gig: Pick<ProviderGig, "pricingModel" | "price" | "priceUnit" | "variants">,
): { pricingType: PricingType; price: number | null; priceUnit: PriceUnit | null } {
  if (gig.pricingModel === "quote" || gig.pricingModel === "negotiable") {
    return { pricingType: "quote", price: null, priceUnit: null };
  }

  const price = gig.pricingModel === "fixed" ? gig.price : gigStartingPrice(gig);
  const pricingType: PricingType = gig.pricingModel === "fixed" ? "fixed" : "starting";
  const unit: PriceUnit | null =
    gig.priceUnit === "hour" ? "hour" : gig.priceUnit === "visit" ? "visit" : "job";

  return { pricingType, price, priceUnit: price === null ? null : unit };
}

export type GigServiceErrorCode =
  "NOT_FOUND" | "INVALID_INPUT" | "INVALID_TRANSITION" | "NOT_PUBLISHABLE" | "GIG_UNAVAILABLE";

export class GigServiceError extends Error {
  readonly code: GigServiceErrorCode;
  // For NOT_PUBLISHABLE: which publishing requirements are unmet.
  readonly missing?: readonly string[];

  constructor(code: GigServiceErrorCode, message: string, missing?: readonly string[]) {
    super(message);
    this.name = "GigServiceError";
    this.code = code;
    this.missing = missing;
  }
}

export type GigService = {
  listGigs(signal?: AbortSignal): Promise<ProviderGig[]>;
  getGig(gigId: string, signal?: AbortSignal): Promise<ProviderGig | null>;
  createGig(input: GigDraftInput): Promise<ProviderGig>;
  updateGig(gigId: string, input: GigDraftInput): Promise<ProviderGig>;
  setStatus(gigId: string, status: GigStatus): Promise<ProviderGig>;
  duplicateGig(gigId: string): Promise<ProviderGig>;
};
