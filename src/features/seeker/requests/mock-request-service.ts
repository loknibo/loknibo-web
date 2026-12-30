import {
  type CreateServiceRequestInput,
  type RequestService,
  RequestServiceError,
  type RequestStatus,
  type ServiceRequest,
} from "./types";

// Development-only stand-in for the request endpoints. In-memory for the life of
// the page, the single place that fabricates data. A submitted request is
// always "pending" — never a confirmed booking. Documented backend gaps:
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

// Representative existing requests so the management views and status flows are
// demonstrable out of the box, mirroring the demo profile seed. Not a booking
// record: these stand in for data the backend would own.
function seedRequests(): ServiceRequest[] {
  return [
    {
      id: "req-1001",
      type: "direct",
      providerId: "prov-ac-01",
      providerName: "Rafiqul Islam",
      categorySlug: "ac-cooling",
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
      quote: { amount: 1800, note: "Includes gas refill and cleaning." },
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
      categorySlug: "cleaning",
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
      const createdAt = nowIso();
      const request: ServiceRequest = {
        ...clone(input),
        id: `req-${counter}`,
        status: "pending",
        providerName: null,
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
