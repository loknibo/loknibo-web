// The service-request domain. No approved backend contract exists yet, so these
// client-side shapes live behind the unimplemented backend boundary in
// `mock-request-service`. Statuses mirror a conventional marketplace lifecycle;
// the real backend enum and transition rules replace these when the contract
// lands. Nothing here fabricates a confirmed booking: a submitted request is
// "pending" until a provider acts.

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

export type CreateServiceRequestInput = {
  type: RequestType;
  providerId: string | null;
  categorySlug: string;
  description: string;
  attachments: RequestAttachment[];
  location: RequestLocation;
  scheduleType: ScheduleType;
  preferredDate: string | null;
  preferredTime: string | null;
};

export type ServiceRequest = CreateServiceRequestInput & {
  id: string;
  status: RequestStatus;
  createdAt: string;
  // Populated for direct requests and once an open request is assigned.
  providerName: string | null;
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

export class RequestServiceError extends Error {
  readonly code: "NOT_FOUND" | "INVALID_TRANSITION" | "UNAVAILABLE";

  constructor(code: "NOT_FOUND" | "INVALID_TRANSITION" | "UNAVAILABLE", message: string) {
    super(message);
    this.name = "RequestServiceError";
    this.code = code;
  }
}
