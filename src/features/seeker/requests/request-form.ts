import { z } from "zod";

import type {
  PriceUnit,
  PricingType,
  ProviderServiceOffering,
  ServiceCatalogEntry,
} from "../types";

import type {
  CreateServiceRequestInput,
  RequestAttachment,
  RequestItemSource,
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
export const MIN_TITLE_LENGTH = 6;
export const MAX_TITLE_LENGTH = 80;
export const TITLE_COUNTER_THRESHOLD = 60;
export const MAX_NOTE_LENGTH = 300;
export const NOTE_COUNTER_THRESHOLD = 250;
export const MIN_CUSTOM_LABEL_LENGTH = 3;
export const MAX_CUSTOM_LABEL_LENGTH = 60;
// Request-level limits (proposed, pending SRS sign-off): a request holds a
// bounded number of services, and only a few of those may be free-text custom
// items. Enforced at the form boundary and documented as a backend gap.
export const MAX_ITEMS = 10;
export const MAX_CUSTOM_ITEMS = 3;

// Coarse time-of-day labels. The seeker no longer picks one directly; it is
// derived from the exact preferred time so the label is never vaguer than the
// time itself.
export const timeOfDayBuckets = ["morning", "afternoon", "evening"] as const;
export type TimeOfDayBucket = (typeof timeOfDayBuckets)[number];

// Selectable preferred times (local wall-clock "HH:mm"), on the half hour across
// a sensible service window. Kept here so the form and its tests agree.
export const scheduleTimeOptions: string[] = (() => {
  const slots: string[] = [];
  for (let minutes = 6 * 60; minutes <= 21 * 60 + 30; minutes += 30) {
    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;
    slots.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
  }
  return slots;
})();

const TIME_PATTERN = /^(\d{1,2}):(\d{2})$/;

// Derives the time-of-day bucket from an exact "HH:mm" time: morning before
// noon, afternoon until 17:00, evening after. Returns null for an unset/invalid
// time so callers can omit the label.
export function timeOfDayBucket(time: string): TimeOfDayBucket | null {
  const match = TIME_PATTERN.exec(time);
  if (!match) {
    return null;
  }
  const hour = Number(match[1]);
  if (hour < 0 || hour > 23) {
    return null;
  }
  if (hour < 12) {
    return "morning";
  }
  if (hour < 17) {
    return "afternoon";
  }
  return "evening";
}

// Grapheme-accurate length. Bengali conjuncts span several code units, so a
// `.length` check would reject valid short input; segment by grapheme instead.
const graphemeSegmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

export function countGraphemes(value: string): number {
  if (graphemeSegmenter) {
    return Array.from(graphemeSegmenter.segment(value)).length;
  }
  return Array.from(value).length;
}

// A selected service in the draft. `key` is a stable client id used for React
// keys and to key the per-item note draft, since custom items have neither an
// offering id nor a slug. Direct-request items carry the offering id and its
// pricing snapshot (for the review screen); open-request items have no offering
// or pricing yet; custom items carry the seeker's `customLabel`. The pricing
// fields are display-only — the backend re-derives authoritative pricing.
export type RequestDraftItem = {
  key: string;
  source: RequestItemSource;
  offeringId: string | null;
  serviceSlug: string;
  categorySlug: string;
  customLabel: string | null;
  pricingType: PricingType | null;
  price: number | null;
  priceUnit: PriceUnit | null;
  note: string;
};

let itemKeyCounter = 0;
function nextItemKey(): string {
  itemKeyCounter += 1;
  return `draft-item-${itemKeyCounter}`;
}

export function createOfferingItem(offering: ProviderServiceOffering): RequestDraftItem {
  return {
    key: nextItemKey(),
    source: "offering",
    offeringId: offering.id,
    serviceSlug: offering.serviceSlug,
    categorySlug: offering.categorySlug,
    customLabel: null,
    pricingType: offering.pricingType,
    price: offering.price,
    priceUnit: offering.priceUnit,
    note: "",
  };
}

export function createCatalogItem(entry: ServiceCatalogEntry): RequestDraftItem {
  return {
    key: nextItemKey(),
    source: "catalog",
    offeringId: null,
    serviceSlug: entry.slug,
    categorySlug: entry.categorySlug,
    customLabel: null,
    pricingType: null,
    price: null,
    priceUnit: null,
    note: "",
  };
}

export function createCustomItem(input: {
  label: string;
  categorySlug: string | null;
}): RequestDraftItem {
  return {
    key: nextItemKey(),
    source: "custom",
    offeringId: null,
    serviceSlug: "",
    categorySlug: input.categorySlug ?? "",
    customLabel: input.label,
    pricingType: null,
    price: null,
    priceUnit: null,
    note: "",
  };
}

// The in-progress form state. Kept flat and all-optional where the UI collects
// it step by step, then validated as a whole before submission so a draft is
// never discarded on a transient failure.
export type RequestDraft = {
  type: RequestType;
  providerId: string | null;
  title: string;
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
  // Exact wall-clock time as "HH:mm", or "" when unset. The time-of-day bucket
  // (morning/afternoon/evening) is derived from this, never chosen separately.
  preferredTime: string;
};

export function createEmptyDraft(options: {
  type: RequestType;
  providerId: string | null;
  locationLabel: string;
}): RequestDraft {
  return {
    type: options.type,
    providerId: options.providerId,
    title: "",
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
// localized without threading `t` through this module. Length checks that must
// be grapheme-accurate (title, note, custom label) run in the superRefine where
// `countGraphemes` is available.
export const requestDraftSchema = z
  .object({
    type: z.enum(["direct", "open"]),
    providerId: z.string().nullable(),
    title: z.string(),
    items: z
      .array(
        z.object({
          key: z.string(),
          source: z.enum(["catalog", "offering", "custom"]),
          offeringId: z.string().nullable(),
          serviceSlug: z.string(),
          categorySlug: z.string(),
          customLabel: z.string().nullable(),
          pricingType: z.enum(["fixed", "starting", "quote"]).nullable(),
          price: z.number().nullable(),
          priceUnit: z.enum(["visit", "hour", "job"]).nullable(),
          note: z.string(),
        }),
      )
      .min(1, "items")
      .max(MAX_ITEMS, "itemsMax"),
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
    const titleLength = countGraphemes(draft.title.trim());
    if (titleLength === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "titleRequired", path: ["title"] });
    } else if (titleLength < MIN_TITLE_LENGTH) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "titleShort", path: ["title"] });
    } else if (titleLength > MAX_TITLE_LENGTH) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "titleLong", path: ["title"] });
    }

    let customCount = 0;
    draft.items.forEach((item, index) => {
      if (item.source === "custom") {
        customCount += 1;
        const label = item.customLabel?.trim() ?? "";
        const labelLength = countGraphemes(label);
        if (labelLength < MIN_CUSTOM_LABEL_LENGTH || labelLength > MAX_CUSTOM_LABEL_LENGTH) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "customLabel",
            path: ["items", index, "customLabel"],
          });
        }
      } else if (item.serviceSlug.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "items",
          path: ["items", index, "serviceSlug"],
        });
      }
      if (countGraphemes(item.note.trim()) > MAX_NOTE_LENGTH) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "noteLong",
          path: ["items", index, "note"],
        });
      }
    });

    if (customCount > MAX_CUSTOM_ITEMS) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "customMax", path: ["items"] });
    }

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
    title: draft.title.trim(),
    // Send only the offering/catalog reference (or the custom label) and an
    // optional note; the backend re-derives category and pricing from the
    // authoritative record. A custom item carries its label and a category hint.
    items: draft.items.map((item) => ({
      source: item.source,
      offeringId: item.offeringId,
      serviceSlug: item.serviceSlug,
      customLabel: item.source === "custom" ? (item.customLabel?.trim() ?? null) : null,
      categorySlug: item.source === "custom" ? item.categorySlug || null : null,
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
