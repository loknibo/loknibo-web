import { describe, expect, it } from "vitest";

import { createMockRequestService } from "@/features/seeker/requests/mock-request-service";
import {
  type CreateRequestItemInput,
  type CreateServiceRequestInput,
  RequestServiceError,
} from "@/features/seeker/requests/types";

function catalogItem(serviceSlug: string, note: string | null = null): CreateRequestItemInput {
  return {
    source: "catalog",
    offeringId: null,
    serviceSlug,
    customLabel: null,
    categorySlug: null,
    note,
  };
}

function offeringItem(
  offeringId: string,
  serviceSlug: string,
  note: string | null = null,
): CreateRequestItemInput {
  return {
    source: "offering",
    offeringId,
    serviceSlug,
    customLabel: null,
    categorySlug: null,
    note,
  };
}

function customItem(
  label: string,
  categorySlug: string | null = null,
  note: string | null = null,
): CreateRequestItemInput {
  return {
    source: "custom",
    offeringId: null,
    serviceSlug: "",
    customLabel: label,
    categorySlug,
    note,
  };
}

function baseInput(overrides: Partial<CreateServiceRequestInput> = {}): CreateServiceRequestInput {
  return {
    type: "open",
    providerId: null,
    title: "Deep clean before guests",
    items: [catalogItem("home-cleaning")],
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
    expect(created.title).toBe("Deep clean before guests");
    expect(created.providerName).toBeNull();
    expect(created.quote).toBeNull();
    expect(created.timeline).toEqual([expect.objectContaining({ status: "pending" })]);
  });

  it("lists created requests newest first", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    const first = await service.createRequest(baseInput());
    const second = await service.createRequest(baseInput());

    const list = await service.listRequests();
    expect(list.map((request) => request.id)).toEqual([second.id, first.id]);
  });

  it("preserves the provider association and offering items on a direct request", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    const created = await service.createRequest(
      baseInput({
        type: "direct",
        providerId: "prov-ac-01",
        items: [
          offeringItem("off-ac-01-servicing", "ac-servicing"),
          offeringItem("off-ac-01-repair", "ac-repair", "Rattling noise."),
        ],
      }),
    );
    expect(created.type).toBe("direct");
    expect(created.providerId).toBe("prov-ac-01");
    // The provider's display name is snapshotted from the authoritative record
    // so the request detail never falls back to the open-request label.
    expect(created.providerName).toBe("Rafiqul Islam");
    expect(created.items).toHaveLength(2);
    // Pricing is snapshotted from the authoritative offering, not the client.
    expect(created.items[0]).toMatchObject({
      source: "offering",
      offeringId: "off-ac-01-servicing",
      serviceSlug: "ac-servicing",
      pricingType: "fixed",
      price: 600,
    });
    expect(created.items[1]).toMatchObject({ pricingType: "quote", price: null });
  });

  it("creates an open request with multiple catalog services", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    const created = await service.createRequest(
      baseInput({
        items: [catalogItem("home-cleaning"), catalogItem("kitchen-cleaning")],
      }),
    );
    expect(created.items.map((item) => item.serviceSlug)).toEqual([
      "home-cleaning",
      "kitchen-cleaning",
    ]);
    // An open request has no provider yet, so no name is snapshotted.
    expect(created.providerId).toBeNull();
    expect(created.providerName).toBeNull();
    // Open items carry no provider pricing yet.
    expect(created.items.every((item) => item.pricingType === null && item.price === null)).toBe(
      true,
    );
  });

  it("creates a custom item without touching the catalog", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    const created = await service.createRequest(
      baseInput({
        items: [customItem("CCTV camera setup", "electrical", "Four cameras.")],
      }),
    );
    expect(created.items).toHaveLength(1);
    expect(created.items[0]).toMatchObject({
      source: "custom",
      offeringId: null,
      serviceSlug: "",
      customLabel: "CCTV camera setup",
      categorySlug: "electrical",
      note: "Four cameras.",
      pricingType: null,
      price: null,
    });
  });

  it("rejects a custom item with an empty label", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    await expect(
      service.createRequest(baseInput({ items: [customItem("   ")] })),
    ).rejects.toMatchObject({ code: "INVALID_REQUEST" });
  });

  it("rejects a request with no items", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    await expect(service.createRequest(baseInput({ items: [] }))).rejects.toMatchObject({
      code: "INVALID_REQUEST",
    });
  });

  it("rejects a direct item whose offering belongs to another provider", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    await expect(
      service.createRequest(
        baseInput({
          type: "direct",
          providerId: "prov-plumb-01",
          items: [offeringItem("off-ac-01-servicing", "ac-servicing")],
        }),
      ),
    ).rejects.toMatchObject({ code: "INVALID_REQUEST" });
  });

  it("rejects a direct item for an inactive offering", async () => {
    const service = createMockRequestService({ delay: 0, seed: false });
    await expect(
      service.createRequest(
        baseInput({
          type: "direct",
          providerId: "prov-elec-01",
          // off-elec-01-switch is seeded inactive.
          items: [offeringItem("off-elec-01-switch", "switch-repair")],
        }),
      ),
    ).rejects.toMatchObject({ code: "INVALID_REQUEST" });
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
