// The service-request domain. No approved backend contract exists yet, so these
// client-side shapes live behind the unimplemented backend boundary in
// `mock-request-service`. Statuses mirror a conventional marketplace lifecycle;
// the real backend enum and transition rules replace these when the contract
// lands. Nothing here fabricates a confirmed booking: a submitted request is
// "pending" until a provider acts.

import type { PriceUnit, PricingType } from "../types";

export type RequestType = "direct" | "open";

export type RequestStatus =
  "pending" | "accepted" | "quoted" | "in_progress" | "completed" | "cancelled";

export type ScheduleType = "flexible" | "scheduled";

// A service location for a request. Seeded from the account's saved address but
// captured per request; the extra fields refine the delivery point without
// exposing or altering the saved address.
export type RequestLocation = {
  label: string;
  houseNumber: string | null;
  roadNumber: string | null;
  landmark: string | null;
};

// An attached photo. Held as a data URL in the mock (no upload endpoint exists;
// real upload is a documented backend gap). `name` and `size` support the
// preview and validation UI.
export type RequestAttachment = {
  id: string;
  name: string;
  dataUrl: string;
  size: number;
};

export type RequestQuote = {
  amount: number;
  note: string | null;
};

export type RequestTimelineEntry = {
  status: RequestStatus;
  at: string;
};

// Where a request item came from. "offering" is a direct request's provider
// offering (priced); "catalog" is an open request's shared-catalog service
// (unpriced until a provider responds); "custom" is a free-text service the
// seeker described because the catalog/offerings had no match. A custom item
// has no catalog slug or offering, so it is never priced from a record and is
// excluded from catalog-based provider matching. The custom line contract is a
// documented backend gap — the real backend owns how these are triaged.
export type RequestItemSource = "catalog" | "offering" | "custom";

// One service line in a request. A single request can contain several. For a
// direct request each item references a provider offering (`offeringId`) whose
// pricing is snapshotted at submission, so a later price change never rewrites
// request history. For an open request no provider is chosen yet, so
// `offeringId` is null and pricing is not yet applicable (`pricingType` null).
// `serviceSlug` is the normalized catalog link and resolves to a localized name
// via i18n, so no single-language name is frozen into the record. A custom item
// has an empty `serviceSlug` and carries the seeker's `customLabel` verbatim
// (never localized). The parent request owns its items; the parent/child
// foreign key is a backend concern.
export type RequestItem = {
  id: string;
  source: RequestItemSource;
  offeringId: string | null;
  serviceSlug: string;
  categorySlug: string;
  // The seeker's own words for a custom item; null for catalog/offering items.
  customLabel: string | null;
  pricingType: PricingType | null;
  price: number | null;
  priceUnit: PriceUnit | null;
  note: string | null;
  // An item-specific quotation, where a provider later quotes a quote-required
  // item. Null until then; the overall request-level quote lives on the parent.
  quote: RequestQuote | null;
};

// What the client sends per item. The backend re-derives category and pricing
// from the authoritative offering (direct) or catalog entry (open), so the
// client never sends a price — it cannot be tampered with in transit. A custom
// item sends its `customLabel` and an optional `categorySlug` hint ("closest
// category", null when the seeker is unsure); its `serviceSlug` is empty.
export type CreateRequestItemInput = {
  source: RequestItemSource;
  offeringId: string | null;
  serviceSlug: string;
  customLabel: string | null;
  categorySlug: string | null;
  note: string | null;
};

export type CreateServiceRequestInput = {
  type: RequestType;
  providerId: string | null;
  // A short, seeker-written headline so providers grasp the request at a glance.
  // Required at the form boundary; the backend owns the authoritative length
  // rule (a documented gap — the client counts graphemes).
  title: string;
  items: CreateRequestItemInput[];
  description: string;
  attachments: RequestAttachment[];
  location: RequestLocation;
  scheduleType: ScheduleType;
  preferredDate: string | null;
  preferredTime: string | null;
};

export type ServiceRequest = Omit<CreateServiceRequestInput, "items"> & {
  id: string;
  items: RequestItem[];
  status: RequestStatus;
  createdAt: string;
  // Populated for direct requests and once an open request is assigned.
  providerName: string | null;
  // The overall request-level quote (the parent). Individual quote-required
  // items may also carry their own `quote`.
  quote: RequestQuote | null;
  timeline: RequestTimelineEntry[];
};

export type RequestService = {
  createRequest(input: CreateServiceRequestInput, signal?: AbortSignal): Promise<ServiceRequest>;
  listRequests(signal?: AbortSignal): Promise<ServiceRequest[]>;
  getRequest(requestId: string, signal?: AbortSignal): Promise<ServiceRequest | null>;
  // Status transitions the seeker is allowed to drive. Each is validated
  // against the current status at the boundary and rejects an invalid move.
  cancelRequest(requestId: string, signal?: AbortSignal): Promise<ServiceRequest>;
  acceptQuote(requestId: string, signal?: AbortSignal): Promise<ServiceRequest>;
  confirmCompletion(requestId: string, signal?: AbortSignal): Promise<ServiceRequest>;
};

export type RequestServiceErrorCode =
  | "NOT_FOUND"
  | "INVALID_TRANSITION"
  | "UNAVAILABLE"
  // Submission rejected at the backend boundary: no items, an unknown service,
  // an inactive offering, or an offering not owned by the selected provider.
  | "INVALID_REQUEST";

export class RequestServiceError extends Error {
  readonly code: RequestServiceErrorCode;

  constructor(code: RequestServiceErrorCode, message: string) {
    super(message);
    this.name = "RequestServiceError";
    this.code = code;
  }
}
