import { describe, expect, it } from "vitest";

import { createMockRequestService } from "@/features/seeker/requests/mock-request-service";
import {
  type CreateServiceRequestInput,
  RequestServiceError,
} from "@/features/seeker/requests/types";

function baseInput(overrides: Partial<CreateServiceRequestInput> = {}): CreateServiceRequestInput {
  return {
    type: "open",
    providerId: null,
    categorySlug: "cleaning",
    description: "Need a deep clean of a two-bedroom flat before guests arrive.",
    attachments: [],
    location: { label: "Mohammadpur, Dhaka", houseNumber: null, roadNumber: null, landmark: null },
    scheduleType: "flexible",
    preferredDate: null,
    preferredTime: null,
    ...overrides,
  };
}

describe("mock request service", () => {
  it("creates a request as pending with an initial timeline entry", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    const created = await service.createRequest(baseInput());

    expect(created.status).toBe("pending");
    expect(created.id.startsWith("req-")).toBe(true);
    expect(created.providerName).toBeNull();
    expect(created.quote).toBeNull();
    expect(created.timeline).toEqual([expect.objectContaining({ status: "pending" })]);
  });

  it("lists created requests newest first", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    const first = await service.createRequest(baseInput({ categorySlug: "cleaning" }));
    const second = await service.createRequest(baseInput({ categorySlug: "plumbing" }));

    const list = await service.listRequests();
    expect(list.map((request) => request.id)).toEqual([second.id, first.id]);
  });

  it("preserves the provider association on a direct request", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    const created = await service.createRequest(
      baseInput({ type: "direct", providerId: "prov-ac-01" }),
    );
    expect(created.type).toBe("direct");
    expect(created.providerId).toBe("prov-ac-01");
  });

  it("cancels a pending request and records the transition", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    const created = await service.createRequest(baseInput());
    const cancelled = await service.cancelRequest(created.id);

    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.timeline.at(-1)?.status).toBe("cancelled");
  });

  it("rejects an invalid transition", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    const created = await service.createRequest(baseInput());

    // A fresh request is pending; there is no quote to accept.
    await expect(service.acceptQuote(created.id)).rejects.toBeInstanceOf(RequestServiceError);
    await expect(service.acceptQuote(created.id)).rejects.toMatchObject({
      code: "INVALID_TRANSITION",
    });
  });

  it("rejects actions on an unknown request", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    await expect(service.cancelRequest("missing")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("walks a quoted request through acceptance and completion", async () => {
    const service = createMockRequestService({ delay: 0, seed: true });
    const list = await service.listRequests();
    const quoted = list.find((request) => request.status === "quoted");
    if (!quoted) {
      throw new Error("expected a seeded quoted request");
    }

    const accepted = await service.acceptQuote(quoted.id);
    expect(accepted.status).toBe("in_progress");

    const completed = await service.confirmCompletion(quoted.id);
    expect(completed.status).toBe("completed");

    // Completed is terminal for the seeker.
    await expect(service.cancelRequest(quoted.id)).rejects.toMatchObject({
      code: "INVALID_TRANSITION",
    });
  });
});
