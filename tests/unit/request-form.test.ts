import { describe, expect, it } from "vitest";

import {
  createEmptyDraft,
  draftToInput,
  requestDraftSchema,
} from "@/features/seeker/requests/request-form";

describe("request form", () => {
  it("seeds a direct draft from provider context", () => {
    const draft = createEmptyDraft({
      type: "direct",
      providerId: "prov-ac-01",
      categorySlug: "ac-cooling",
      locationLabel: "Dhanmondi, Dhaka",
    });
    expect(draft.type).toBe("direct");
    expect(draft.providerId).toBe("prov-ac-01");
    expect(draft.categorySlug).toBe("ac-cooling");
    expect(draft.location.label).toBe("Dhanmondi, Dhaka");
    expect(draft.scheduleType).toBe("flexible");
  });

  it("rejects a draft with too short a description", () => {
    const draft = createEmptyDraft({
      type: "open",
      providerId: null,
      categorySlug: "cleaning",
      locationLabel: "Mohammadpur",
    });
    draft.description = "too short";

    const result = requestDraftSchema.safeParse(draft);
    expect(result.success).toBe(false);
  });

  it("requires a date and time when scheduled", () => {
    const draft = createEmptyDraft({
      type: "open",
      providerId: null,
      categorySlug: "cleaning",
      locationLabel: "Mohammadpur",
    });
    draft.description = "Please deep clean the whole apartment this weekend.";
    draft.scheduleType = "scheduled";

    const missing = requestDraftSchema.safeParse(draft);
    expect(missing.success).toBe(false);

    draft.preferredDate = "2027-01-10";
    draft.preferredTime = "morning";
    expect(requestDraftSchema.safeParse(draft).success).toBe(true);
  });

  it("maps a flexible draft to input with null schedule fields and trimmed optionals", () => {
    const draft = createEmptyDraft({
      type: "open",
      providerId: null,
      categorySlug: "cleaning",
      locationLabel: "  Mohammadpur, Dhaka  ",
    });
    draft.description = "  Please deep clean the whole apartment this weekend.  ";
    draft.location.houseNumber = "  ";
    draft.location.roadNumber = "7";

    const input = draftToInput(draft);
    expect(input.preferredDate).toBeNull();
    expect(input.preferredTime).toBeNull();
    expect(input.location.label).toBe("Mohammadpur, Dhaka");
    expect(input.location.houseNumber).toBeNull();
    expect(input.location.roadNumber).toBe("7");
    expect(input.description).toBe("Please deep clean the whole apartment this weekend.");
  });
});
