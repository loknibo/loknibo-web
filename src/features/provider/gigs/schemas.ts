import { z } from "zod";

import type {
  GigAdditionalCharge,
  GigDraftInput,
  GigMedia,
  GigPricingVariant,
  ProviderGig,
} from "./types";
import { defaultUnitForModel, isPricedModel } from "./types";

// Cover image upload constraints. The mock holds the image as a data URL (see
// `GigMedia`); real object-storage upload and optimization are backend gaps.
const coverAllowedTypes = ["image/jpeg", "image/png", "image/webp"] as const;
const coverMaxBytes = 2 * 1024 * 1024;

export type CoverImageError = "coverType" | "coverSize";

export function validateCoverImageFile(file: File): CoverImageError | null {
  if (!coverAllowedTypes.includes(file.type as (typeof coverAllowedTypes)[number])) {
    return "coverType";
  }
  if (file.size > coverMaxBytes) {
    return "coverSize";
  }
  return null;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result as string));
    reader.addEventListener("error", () => reject(reader.error ?? new Error("read-failed")));
    reader.readAsDataURL(file);
  });
}

const coverMediaSchema = z.object({
  id: z.string(),
  dataUrl: z.string(),
  name: z.string(),
});

// Validation messages are keys resolved through the shared `validation` i18n
// namespace (see `useValidationErrorMessage`). Keep new keys registered there
// and in both locale bundles.

// Up to 7 integer digits with an optional 2-decimal part. Amounts are entered as
// strings and parsed to numbers by `buildGigDraftInput`.
const amountPattern = /^\d{1,7}(\.\d{1,2})?$/;

const gigPricingModelSchema = z.enum(
  ["fixed", "starting", "hourly", "per_unit", "per_sqft", "inspection", "quote", "negotiable"],
  { message: "pricingModelRequired" },
);

const gigPriceUnitSchema = z.enum(["job", "hour", "unit", "sqft", "visit"]);

const optionalAmount = z
  .string()
  .trim()
  .optional()
  .refine((value) => !value || amountPattern.test(value), "amountInvalid");

const variantFormSchema = z.object({
  name: z.string().trim().min(1, "variantNameRequired").max(60, "variantNameTooLong"),
  description: z.string().trim().max(200, "variantDescriptionTooLong").optional().or(z.literal("")),
  amount: z
    .string()
    .trim()
    .min(1, "amountRequired")
    .refine((value) => amountPattern.test(value), "amountInvalid"),
  unit: gigPriceUnitSchema.optional(),
});

const additionalChargeFormSchema = z.object({
  name: z.string().trim().min(1, "chargeNameRequired").max(60, "chargeNameTooLong"),
  amount: z
    .string()
    .trim()
    .min(1, "amountRequired")
    .refine((value) => amountPattern.test(value), "amountInvalid"),
  kind: z.enum(["optional", "conditional"]),
  note: z.string().trim().max(200, "chargeNoteTooLong").optional().or(z.literal("")),
});

// The form validates structural correctness only: a gig must be tied to a
// service, amounts must be well-formed, and text fields stay within length
// limits. It does not require the fields that make a gig *publishable* (title,
// descriptions, a price, a service area) — those are enforced separately by
// `gigPublishingGaps`, so a provider can always save an incomplete draft.
export const gigFormSchema = z.object({
  serviceSlug: z.string().min(1, "serviceRequired"),
  title: z.string().trim().max(100, "gigTitleTooLong"),
  shortDescription: z.string().trim().max(160, "shortDescriptionTooLong"),
  description: z.string().trim().max(2000, "descriptionTooLong"),
  included: z.string().trim().max(1000, "includedTooLong").optional().or(z.literal("")),
  excluded: z.string().trim().max(1000, "excludedTooLong").optional().or(z.literal("")),
  pricingModel: gigPricingModelSchema,
  price: optionalAmount,
  priceUnit: gigPriceUnitSchema.optional(),
  variants: z.array(variantFormSchema).max(10, "tooManyVariants"),
  additionalCharges: z.array(additionalChargeFormSchema).max(10, "tooManyCharges"),
  cover: coverMediaSchema.nullable(),
  serviceAreas: z.array(z.string().trim().min(1)).max(20, "tooManyServiceAreas"),
});

export type GigFormValues = z.infer<typeof gigFormSchema>;

export function emptyGigFormValues(serviceSlug = ""): GigFormValues {
  return {
    serviceSlug,
    title: "",
    shortDescription: "",
    description: "",
    included: "",
    excluded: "",
    pricingModel: "fixed",
    price: "",
    priceUnit: "job",
    variants: [],
    additionalCharges: [],
    cover: null,
    serviceAreas: [],
  };
}

// The gig's cover media item, if one is set (or the first media item as a
// fallback for legacy records that never recorded a cover id).
function gigCover(gig: ProviderGig): GigMedia | null {
  return gig.media.find((item) => item.id === gig.coverMediaId) ?? gig.media[0] ?? null;
}

// Seeds the edit form from a stored gig, converting numbers/nulls to the string
// forms the inputs use.
export function gigFormDefaults(gig: ProviderGig): GigFormValues {
  return {
    serviceSlug: gig.serviceSlug,
    title: gig.title,
    shortDescription: gig.shortDescription,
    description: gig.description,
    included: gig.included ?? "",
    excluded: gig.excluded ?? "",
    pricingModel: gig.pricingModel,
    price: gig.price === null ? "" : String(gig.price),
    priceUnit: gig.priceUnit ?? defaultUnitForModel(gig.pricingModel) ?? "job",
    variants: gig.variants.map((variant) => ({
      name: variant.name,
      description: variant.description ?? "",
      amount: String(variant.amount),
      unit: variant.unit ?? undefined,
    })),
    additionalCharges: gig.additionalCharges.map((charge) => ({
      name: charge.name,
      amount: String(charge.amount),
      kind: charge.kind,
      note: charge.note ?? "",
    })),
    cover: gigCover(gig),
    serviceAreas: [...gig.serviceAreas],
  };
}

function toVariant(value: GigFormValues["variants"][number]): GigPricingVariant {
  return {
    id: `var_${value.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}_${Math.random().toString(36).slice(2, 8)}`,
    name: value.name.trim(),
    description: value.description?.trim() ? value.description.trim() : null,
    amount: Number(value.amount),
    unit: value.unit ?? null,
  };
}

function toCharge(value: GigFormValues["additionalCharges"][number]): GigAdditionalCharge {
  return {
    id: `chg_${value.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}_${Math.random().toString(36).slice(2, 8)}`,
    name: value.name.trim(),
    amount: Number(value.amount),
    kind: value.kind,
    note: value.note?.trim() ? value.note.trim() : null,
  };
}

// Converts validated form values into the service draft input. The service
// derives category/subcategory from the service slug and normalizes pricing, so
// this only shapes client values.
export function buildGigDraftInput(values: GigFormValues): GigDraftInput {
  const priced = isPricedModel(values.pricingModel);

  return {
    serviceSlug: values.serviceSlug,
    title: values.title.trim(),
    shortDescription: values.shortDescription.trim(),
    description: values.description.trim(),
    included: values.included?.trim() ? values.included.trim() : null,
    excluded: values.excluded?.trim() ? values.excluded.trim() : null,
    pricingModel: values.pricingModel,
    price: priced && values.price ? Number(values.price) : null,
    priceUnit: priced ? (values.priceUnit ?? null) : null,
    variants: priced ? values.variants.map(toVariant) : [],
    additionalCharges: values.additionalCharges.map(toCharge),
    media: values.cover ? [values.cover] : [],
    coverMediaId: values.cover?.id ?? null,
    serviceAreas: values.serviceAreas.map((area) => area.trim()).filter(Boolean),
    availabilityMode: "inherit",
  };
}
