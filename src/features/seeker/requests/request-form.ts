import { z } from "zod";

import type { PriceUnit, PricingType } from "../types";

import type {
  CreateServiceRequestInput,
  RequestAttachment,
  RequestType,
  ScheduleType,
} from "./types";

// The new-request route accepts an optional provider (direct journey) and
// category prefill. Both are tolerant: a malformed value is dropped rather than
// throwing so shared and hand-edited URLs stay resilient.
export const requestNewSearchSchema = z.object({
  providerId: z.string().optional().catch(undefined),
  category: z.string().optional().catch(undefined),
});

export type RequestNewSearchParams = z.infer<typeof requestNewSearchSchema>;

export const MAX_ATTACHMENTS = 4;
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const MIN_DESCRIPTION_LENGTH = 20;
export const MAX_DESCRIPTION_LENGTH = 1000;

export const preferredTimeValues = ["morning", "afternoon", "evening"] as const;
export type PreferredTime = (typeof preferredTimeValues)[number];

// A selected service in the draft. Direct-request items carry the offering id
// and its pricing snapshot (for the review screen); open-request items have no
// offering or pricing yet. The pricing fields are display-only — the backend
// re-derives authoritative pricing from the offering at submission.
export type RequestDraftItem = {
  offeringId: string | null;
  serviceSlug: string;
  categorySlug: string;
  pricingType: PricingType | null;
  price: number | null;
  priceUnit: PriceUnit | null;
  note: string;
};

// The in-progress form state. Kept flat and all-optional where the UI collects
// it step by step, then validated as a whole before submission so a draft is
// never discarded on a transient failure.
export type RequestDraft = {
  type: RequestType;
  providerId: string | null;
  items: RequestDraftItem[];
  description: string;
  attachments: RequestAttachment[];
  location: {
    label: string;
    houseNumber: string;
    roadNumber: string;
    landmark: string;
  };
  scheduleType: ScheduleType;
  preferredDate: string;
  preferredTime: PreferredTime | "";
};

export function createEmptyDraft(options: {
  type: RequestType;
  providerId: string | null;
  locationLabel: string;
}): RequestDraft {
  return {
    type: options.type,
    providerId: options.providerId,
    items: [],
    description: "",
    attachments: [],
    location: {
      label: options.locationLabel,
      houseNumber: "",
      roadNumber: "",
      landmark: "",
    },
    scheduleType: "flexible",
    preferredDate: "",
    preferredTime: "",
  };
}

const trimmedOptional = (value: string): string | null => {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};

// Validates a draft into the backend input shape. Error messages are i18n keys
// under `requestForm.errors`, resolved by the form so validation stays
// localized without threading `t` through this module.
export const requestDraftSchema = z
  .object({
    type: z.enum(["direct", "open"]),
    providerId: z.string().nullable(),
    items: z
      .array(
        z.object({
          offeringId: z.string().nullable(),
          serviceSlug: z.string().min(1),
          categorySlug: z.string().min(1),
          pricingType: z.enum(["fixed", "starting", "quote"]).nullable(),
          price: z.number().nullable(),
          priceUnit: z.enum(["visit", "hour", "job"]).nullable(),
          note: z.string(),
        }),
      )
      .min(1, "items"),
    description: z
      .string()
      .trim()
      .min(MIN_DESCRIPTION_LENGTH, "descriptionShort")
      .max(MAX_DESCRIPTION_LENGTH, "descriptionLong"),
    attachments: z
      .array(
        z.object({
          id: z.string(),
          name: z.string(),
          dataUrl: z.string(),
          size: z.number(),
        }),
      )
      .max(MAX_ATTACHMENTS, "attachments"),
    location: z.object({
      label: z.string().trim().min(1, "location"),
      houseNumber: z.string(),
      roadNumber: z.string(),
      landmark: z.string(),
    }),
    scheduleType: z.enum(["flexible", "scheduled"]),
    preferredDate: z.string(),
    preferredTime: z.string(),
  })
  .superRefine((draft, ctx) => {
    if (draft.scheduleType === "scheduled") {
      if (!draft.preferredDate) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "date", path: ["preferredDate"] });
      }
      if (!draft.preferredTime) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "time", path: ["preferredTime"] });
      }
    }
  });

export function draftToInput(draft: RequestDraft): CreateServiceRequestInput {
  const scheduled = draft.scheduleType === "scheduled";
  return {
    type: draft.type,
    providerId: draft.providerId,
    // Send only the offering/catalog reference and an optional note; the
    // backend re-derives category and pricing from the authoritative record.
    items: draft.items.map((item) => ({
      offeringId: item.offeringId,
      serviceSlug: item.serviceSlug,
      note: trimmedOptional(item.note),
    })),
    description: draft.description.trim(),
    attachments: draft.attachments,
    location: {
      label: draft.location.label.trim(),
      houseNumber: trimmedOptional(draft.location.houseNumber),
      roadNumber: trimmedOptional(draft.location.roadNumber),
      landmark: trimmedOptional(draft.location.landmark),
    },
    scheduleType: draft.scheduleType,
    preferredDate: scheduled && draft.preferredDate ? draft.preferredDate : null,
    preferredTime: scheduled && draft.preferredTime ? draft.preferredTime : null,
  };
}
