import {
  findCatalogServiceBySlug,
  findOfferingById,
  findProviderNameById,
} from "../services/mock-seeker-service";

import {
  type CreateServiceRequestInput,
  type RequestItem,
  type RequestService,
  RequestServiceError,
  type RequestStatus,
  type ServiceRequest,
} from "./types";

// Development-only stand-in for the request endpoints. In-memory for the life of
// the page, the single place that fabricates data. A submitted request is
// always "pending" — never a confirmed booking. A request carries one or more
// service items (parent request + child items); item pricing is snapshotted
// from the authoritative offering at submission. Documented backend gaps:
// real persistence, open-request matching to eligible providers, provider-side
// status changes, and image upload (attachments are held as data URLs here, not
// sent to an upload endpoint).

const SEEKER_CANCELLABLE: RequestStatus[] = ["pending", "accepted", "quoted"];

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function nowIso(): string {
  return new Date().toISOString();
}

// Validates an incoming request's items and builds the stored items with
// server-authoritative snapshots. This is the backend-boundary check: for a
// direct request every offering must exist, belong to the selected provider,
// and be active; for an open request every service must exist in the catalog.
// Pricing is read from the offering, never from the client, and snapshotted so
// a later price change does not rewrite the request.
function buildItems(input: CreateServiceRequestInput, requestId: string): RequestItem[] {
  if (input.items.length === 0) {
    throw new RequestServiceError(
      "INVALID_REQUEST",
      "A request must include at least one service.",
    );
  }

  if (input.type === "direct" && !input.providerId) {
    throw new RequestServiceError("INVALID_REQUEST", "A direct request must name a provider.");
  }

  return input.items.map((item, index): RequestItem => {
    const id = `${requestId}-item-${index + 1}`;

    // A custom item is the seeker's own words; it references no offering or
    // catalog entry, so it is never validated against or priced from a record.
    if (item.source === "custom") {
      const label = item.customLabel?.trim();
      if (!label) {
        throw new RequestServiceError(
          "INVALID_REQUEST",
          "A custom service must include a description.",
        );
      }
      return {
        id,
        source: "custom",
        offeringId: null,
        serviceSlug: "",
        categorySlug: item.categorySlug ?? "",
        customLabel: label,
        pricingType: null,
        price: null,
        priceUnit: null,
        note: item.note,
        quote: null,
      };
    }

    if (input.type === "direct") {
      if (!item.offeringId) {
        throw new RequestServiceError(
          "INVALID_REQUEST",
          "A direct request item must reference a provider offering.",
        );
      }

      const offering = findOfferingById(item.offeringId);
      if (!offering) {
        throw new RequestServiceError("INVALID_REQUEST", "A selected service no longer exists.");
      }
      if (offering.providerId !== input.providerId) {
        throw new RequestServiceError(
          "INVALID_REQUEST",
          "A selected offering is not provided by this provider.",
        );
      }
      if (!offering.active) {
        throw new RequestServiceError(
          "INVALID_REQUEST",
          "A selected offering is no longer available.",
        );
      }

      return {
        id,
        source: "offering",
        offeringId: offering.id,
        serviceSlug: offering.serviceSlug,
        categorySlug: offering.categorySlug,
        customLabel: null,
        pricingType: offering.pricingType,
        price: offering.price,
        priceUnit: offering.priceUnit,
        note: item.note,
        quote: null,
      };
    }

    // Open request: no provider yet, so pricing is not applicable until one is
    // matched. Items reference catalog services only.
    const catalog = findCatalogServiceBySlug(item.serviceSlug);
    if (!catalog) {
      throw new RequestServiceError("INVALID_REQUEST", "A selected service no longer exists.");
    }
    return {
      id,
      source: "catalog",
      offeringId: null,
      serviceSlug: catalog.slug,
      categorySlug: catalog.categorySlug,
      customLabel: null,
      pricingType: null,
      price: null,
      priceUnit: null,
      note: item.note,
      quote: null,
    };
  });
}

// Representative existing requests so the management views and status flows are
// demonstrable out of the box, mirroring the demo profile seed. Not a booking
// record: these stand in for data the backend would own. Item pricing mirrors
// the discovery seed's offerings.
function seedRequests(): ServiceRequest[] {
  return [
    {
      id: "req-1001",
      type: "direct",
      providerId: "prov-ac-01",
      providerName: "Rafiqul Islam",
      title: "Bedroom AC not cooling",
      items: [
        {
          id: "req-1001-item-1",
          source: "offering",
          offeringId: "off-ac-01-servicing",
          serviceSlug: "ac-servicing",
          categorySlug: "ac-cooling",
          customLabel: null,
          pricingType: "fixed",
          price: 600,
          priceUnit: "visit",
          note: null,
          quote: null,
        },
        {
          id: "req-1001-item-2",
          source: "offering",
          offeringId: "off-ac-01-repair",
          serviceSlug: "ac-repair",
          categorySlug: "ac-cooling",
          customLabel: null,
          pricingType: "quote",
          price: null,
          priceUnit: null,
          note: "Also makes a rattling sound when running.",
          quote: { amount: 1200, note: "Compressor relay replacement." },
        },
      ],
      description: "Split AC in the bedroom is not cooling and makes a rattling sound.",
      attachments: [],
      location: {
        label: "Dhanmondi, Dhaka",
        houseNumber: "12/A",
        roadNumber: "7",
        landmark: "Near Rapa Plaza",
      },
      scheduleType: "scheduled",
      preferredDate: "2026-12-24",
      preferredTime: "morning",
      status: "quoted",
      quote: { amount: 1800, note: "Includes servicing and compressor repair." },
      createdAt: "2026-12-20T09:00:00.000Z",
      timeline: [
        { status: "pending", at: "2026-12-20T09:00:00.000Z" },
        { status: "accepted", at: "2026-12-20T11:30:00.000Z" },
        { status: "quoted", at: "2026-12-21T08:15:00.000Z" },
      ],
    },
    {
      id: "req-1000",
      type: "open",
      providerId: null,
      providerName: null,
      title: "Full apartment deep clean before guests",
      items: [
        {
          id: "req-1000-item-1",
          source: "catalog",
          offeringId: null,
          serviceSlug: "home-cleaning",
          categorySlug: "cleaning",
          customLabel: null,
          pricingType: null,
          price: null,
          priceUnit: null,
          note: null,
          quote: null,
        },
        {
          id: "req-1000-item-2",
          source: "catalog",
          offeringId: null,
          serviceSlug: "kitchen-cleaning",
          categorySlug: "cleaning",
          customLabel: null,
          pricingType: null,
          price: null,
          priceUnit: null,
          note: null,
          quote: null,
        },
      ],
      description: "Need a full apartment deep clean before guests arrive.",
      attachments: [],
      location: {
        label: "Mohammadpur, Dhaka",
        houseNumber: null,
        roadNumber: null,
        landmark: null,
      },
      scheduleType: "flexible",
      preferredDate: null,
      preferredTime: null,
      status: "pending",
      quote: null,
      createdAt: "2026-12-26T14:00:00.000Z",
      timeline: [{ status: "pending", at: "2026-12-26T14:00:00.000Z" }],
    },
  ];
}

type MockRequestServiceOptions = {
  delay?: number;
  seed?: boolean;
};

export function createMockRequestService({
  delay = 450,
  seed = true,
}: MockRequestServiceOptions = {}): RequestService {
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

  let requests: ServiceRequest[] = seed ? seedRequests() : [];
  let counter = 2000;

  const find = (requestId: string): ServiceRequest => {
    const request = requests.find((item) => item.id === requestId);
    if (!request) {
      throw new RequestServiceError("NOT_FOUND", "This request no longer exists.");
    }
    return request;
  };

  const transition = (requestId: string, from: RequestStatus[], to: RequestStatus) => {
    const request = find(requestId);
    if (!from.includes(request.status)) {
      throw new RequestServiceError(
        "INVALID_TRANSITION",
        `A ${request.status} request cannot move to ${to}.`,
      );
    }
    request.status = to;
    request.timeline = [...request.timeline, { status: to, at: nowIso() }];
    return clone(request);
  };

  return {
    async createRequest(input: CreateServiceRequestInput, signal) {
      await wait(signal);
      counter += 1;
      const id = `req-${counter}`;
      // Validate and snapshot items first, so an invalid submission rejects
      // without persisting a partial request.
      const items = buildItems(input, id);
      const createdAt = nowIso();
      const request: ServiceRequest = {
        type: input.type,
        providerId: input.providerId,
        title: input.title,
        items,
        description: input.description,
        attachments: clone(input.attachments),
        location: clone(input.location),
        scheduleType: input.scheduleType,
        preferredDate: input.preferredDate,
        preferredTime: input.preferredTime,
        id,
        status: "pending",
        // Snapshot the provider's display name for a direct request from the
        // authoritative record; an open request has no provider yet.
        providerName: input.providerId ? findProviderNameById(input.providerId) : null,
        quote: null,
        createdAt,
        timeline: [{ status: "pending", at: createdAt }],
      };
      requests = [request, ...requests];
      return clone(request);
    },

    async listRequests(signal) {
      await wait(signal);
      return clone(requests);
    },

    async getRequest(requestId, signal) {
      await wait(signal);
      return clone(requests.find((item) => item.id === requestId) ?? null);
    },

    async cancelRequest(requestId, signal) {
      await wait(signal);
      return transition(requestId, SEEKER_CANCELLABLE, "cancelled");
    },

    async acceptQuote(requestId, signal) {
      await wait(signal);
      return transition(requestId, ["quoted"], "in_progress");
    },

    async confirmCompletion(requestId, signal) {
      await wait(signal);
      return transition(requestId, ["in_progress"], "completed");
    },
  };
}

export function createUnavailableRequestService(): RequestService {
  const unavailable = (): Promise<never> =>
    Promise.reject(
      new RequestServiceError("UNAVAILABLE", "Requests are not configured for production."),
    );

  return {
    createRequest: unavailable,
    listRequests: unavailable,
    getRequest: unavailable,
    cancelRequest: unavailable,
    acceptQuote: unavailable,
    confirmCompletion: unavailable,
  };
}

export const requestService: RequestService = import.meta.env.PROD
  ? createUnavailableRequestService()
  : createMockRequestService();
