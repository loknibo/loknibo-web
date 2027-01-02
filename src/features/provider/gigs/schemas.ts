import { z } from "zod";

import type {
  GigAdditionalCharge,
  GigDraftInput,
  GigPriceUnit,
  GigPricingModel,
  GigPricingVariant,
  ProviderGig,
} from "./types";
import { defaultUnitForModel, isPricedModel } from "./types";

// Validation messages are keys resolved through the shared `validation` i18n
// namespace (see `useValidationErrorMessage`). Keep new keys registered there
// and in both locale bundles.

// Up to 7 integer digits with an optional 2-decimal part. Amounts are entered as
// strings and parsed to numbers by `buildGigDraftInput`.
const amountPattern = /^\d{1,7}(\.\d{1,2})?$/;

const gigPricingModelSchema: z.ZodType<GigPricingModel> = z.enum(
  ["fixed", "starting", "hourly", "per_unit", "per_sqft", "inspection", "quote", "negotiable"],
  { message: "pricingModelRequired" },
);

const gigPriceUnitSchema: z.ZodType<GigPriceUnit> = z.enum([
  "job",
  "hour",
  "unit",
  "sqft",
  "visit",
]);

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

export const gigFormSchema = z
  .object({
    serviceSlug: z.string().min(1, "serviceRequired"),
    title: z.string().trim().min(3, "gigTitleTooShort").max(100, "gigTitleTooLong"),
    shortDescription: z
      .string()
      .trim()
      .min(1, "shortDescriptionRequired")
      .max(160, "shortDescriptionTooLong"),
    description: z.string().trim().min(1, "descriptionRequired").max(2000, "descriptionTooLong"),
    included: z.string().trim().max(1000, "includedTooLong").optional().or(z.literal("")),
    excluded: z.string().trim().max(1000, "excludedTooLong").optional().or(z.literal("")),
    pricingModel: gigPricingModelSchema,
    price: optionalAmount,
    priceUnit: gigPriceUnitSchema.optional(),
    variants: z.array(variantFormSchema).max(10, "tooManyVariants"),
    additionalCharges: z.array(additionalChargeFormSchema).max(10, "tooManyCharges"),
    serviceAreas: z.array(z.string().trim().min(1)).max(20, "tooManyServiceAreas"),
  })
  .superRefine((values, ctx) => {
    // A priced model needs at least one amount: a base price or a priced
    // variant. Quote/negotiable models carry no amount at all.
    if (isPricedModel(values.pricingModel)) {
      const hasBase = Boolean(values.price && amountPattern.test(values.price));
      const hasVariant = values.variants.length > 0;
      if (!hasBase && !hasVariant) {
        ctx.addIssue({ code: "custom", message: "priceRequired", path: ["price"] });
      }
    }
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
    serviceAreas: [],
  };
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
    serviceAreas: values.serviceAreas.map((area) => area.trim()).filter(Boolean),
    availabilityMode: "inherit",
  };
}
