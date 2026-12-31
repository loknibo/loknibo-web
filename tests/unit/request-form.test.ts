import { describe, expect, it } from "vitest";

import {
  createCustomItem,
  createEmptyDraft,
  draftToInput,
  MAX_CUSTOM_ITEMS,
  MAX_ITEMS,
  MAX_NOTE_LENGTH,
  type RequestDraft,
  type RequestDraftItem,
  requestDraftSchema,
} from "@/features/seeker/requests/request-form";

let keyCounter = 0;
function openItem(serviceSlug: string, categorySlug: string): RequestDraftItem {
  keyCounter += 1;
  return {
    key: `test-${keyCounter}`,
    source: "catalog",
    offeringId: null,
    serviceSlug,
    categorySlug,
    customLabel: null,
    pricingType: null,
    price: null,
    priceUnit: null,
    note: "",
  };
}

// A draft that passes validation, which callers then invalidate one field at a
// time to assert a specific rule.
function validOpenDraft(): RequestDraft {
  const draft = createEmptyDraft({ type: "open", providerId: null, locationLabel: "Mohammadpur" });
  draft.title = "Deep clean apartment";
  draft.items = [openItem("home-cleaning", "cleaning")];
  draft.description = "Please deep clean the whole apartment this weekend.";
  return draft;
}

describe("request form", () => {
  it("seeds a direct draft from provider context with no services selected", () => {
    const draft = createEmptyDraft({
      type: "direct",
      providerId: "prov-ac-01",
      locationLabel: "Dhanmondi, Dhaka",
    });
    expect(draft.type).toBe("direct");
    expect(draft.providerId).toBe("prov-ac-01");
    expect(draft.title).toBe("");
    expect(draft.items).toEqual([]);
    expect(draft.location.label).toBe("Dhanmondi, Dhaka");
    expect(draft.scheduleType).toBe("flexible");
  });

  it("accepts a complete draft", () => {
    expect(requestDraftSchema.safeParse(validOpenDraft()).success).toBe(true);
  });

  it("rejects a draft with no selected services", () => {
    const draft = validOpenDraft();
    draft.items = [];
    expect(requestDraftSchema.safeParse(draft).success).toBe(false);
  });

  it("requires a title", () => {
    const draft = validOpenDraft();
    draft.title = "";
    expect(requestDraftSchema.safeParse(draft).success).toBe(false);
  });

  it("rejects a title that is too short", () => {
    const draft = validOpenDraft();
    draft.title = "AC";
    const issue = requestDraftSchema.safeParse(draft);
    expect(issue.success).toBe(false);
  });

  it("rejects a draft with too short a description", () => {
    const draft = validOpenDraft();
    draft.description = "too short";
    expect(requestDraftSchema.safeParse(draft).success).toBe(false);
  });

  it("rejects a note that is too long", () => {
    const draft = validOpenDraft();
    draft.items[0].note = "x".repeat(MAX_NOTE_LENGTH + 1);
    expect(requestDraftSchema.safeParse(draft).success).toBe(false);
  });

  it("rejects more than the maximum number of items", () => {
    const draft = validOpenDraft();
    draft.items = Array.from({ length: MAX_ITEMS + 1 }, (_value, index) =>
      openItem(`service-${index}`, "cleaning"),
    );
    expect(requestDraftSchema.safeParse(draft).success).toBe(false);
  });

  it("rejects more than the maximum number of custom items", () => {
    const draft = validOpenDraft();
    draft.items = Array.from({ length: MAX_CUSTOM_ITEMS + 1 }, (_value, index) =>
      createCustomItem({ label: `Custom service ${index}`, categorySlug: null }),
    );
    expect(requestDraftSchema.safeParse(draft).success).toBe(false);
  });

  it("requires a date and time when scheduled", () => {
    const draft = validOpenDraft();
    draft.scheduleType = "scheduled";

    const missing = requestDraftSchema.safeParse(draft);
    expect(missing.success).toBe(false);

    draft.preferredDate = "2027-01-10";
    draft.preferredTime = "morning";
    expect(requestDraftSchema.safeParse(draft).success).toBe(true);
  });

  it("maps a draft to input with per-item references and trimmed optionals", () => {
    const draft = createEmptyDraft({
      type: "open",
      providerId: null,
      locationLabel: "  Mohammadpur, Dhaka  ",
    });
    draft.title = "  Deep clean apartment  ";
    draft.items = [{ ...openItem("home-cleaning", "cleaning"), note: "  top floor  " }];
    draft.description = "  Please deep clean the whole apartment this weekend.  ";
    draft.location.houseNumber = "  ";
    draft.location.roadNumber = "7";

    const input = draftToInput(draft);
    expect(input.title).toBe("Deep clean apartment");
    expect(input.items).toEqual([
      {
        source: "catalog",
        offeringId: null,
        serviceSlug: "home-cleaning",
        customLabel: null,
        categorySlug: null,
        note: "top floor",
      },
    ]);
    expect(input.preferredDate).toBeNull();
    expect(input.preferredTime).toBeNull();
    expect(input.location.label).toBe("Mohammadpur, Dhaka");
    expect(input.location.houseNumber).toBeNull();
    expect(input.location.roadNumber).toBe("7");
    expect(input.description).toBe("Please deep clean the whole apartment this weekend.");
  });

  it("maps a custom item with its label and category hint", () => {
    const draft = validOpenDraft();
    draft.items = [createCustomItem({ label: "CCTV camera setup", categorySlug: "electrical" })];

    const input = draftToInput(draft);
    expect(input.items).toEqual([
      {
        source: "custom",
        offeringId: null,
        serviceSlug: "",
        customLabel: "CCTV camera setup",
        categorySlug: "electrical",
        note: null,
      },
    ]);
  });
});
