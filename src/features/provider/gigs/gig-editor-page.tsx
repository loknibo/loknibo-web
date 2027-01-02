import { useRouter } from "@tanstack/react-router";
import { type ChangeEvent, useMemo, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AddCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  ImageAdd02Icon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toastManager } from "@/components/ui/toast";
import { useValidationErrorMessage } from "@/features/auth/components/auth-fields";
import {
  useCatalogServicesQuery,
  useCategoriesQuery,
} from "@/features/seeker/hooks/use-seeker-discovery";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";
import { formatTaka } from "@/utils/locale-formatters";

import { ProviderTextArea, ProviderTextField } from "../components/provider-fields";
import { ProviderLink } from "../components/provider-link";
import { ProviderPage } from "../components/provider-page";
import { useProviderIdentityQuery } from "../hooks/use-provider-identity";

import { useGigPriceLabel } from "./gig-display";
import { gigPublishingGaps } from "./mock-gig-service";
import {
  buildGigDraftInput,
  emptyGigFormValues,
  type GigFormValues,
  gigFormDefaults,
  gigFormSchema,
  readFileAsDataUrl,
  validateCoverImageFile,
} from "./schemas";
import type { GigMedia, GigPriceUnit, GigPricingModel, ProviderGig } from "./types";
import { defaultUnitForModel, isPricedModel } from "./types";
import { useCreateGig, useGigQuery, useSetGigStatus, useUpdateGig } from "./use-gigs";

const stepOrder = ["service", "details", "pricing", "areas", "review"] as const;
type Step = (typeof stepOrder)[number];

const pricedModels: GigPricingModel[] = [
  "fixed",
  "starting",
  "hourly",
  "per_unit",
  "per_sqft",
  "inspection",
];
const quoteModels: GigPricingModel[] = ["quote", "negotiable"];
const priceUnits: GigPriceUnit[] = ["job", "hour", "unit", "sqft", "visit"];

const stepFields: Record<Step, (keyof GigFormValues)[]> = {
  service: ["serviceSlug"],
  details: ["title", "shortDescription", "description", "included", "excluded", "cover"],
  pricing: ["pricingModel", "price", "priceUnit", "variants", "additionalCharges"],
  areas: ["serviceAreas"],
  review: [],
};

function createMediaId(): string {
  const globalCrypto = globalThis.crypto;
  if (globalCrypto && typeof globalCrypto.randomUUID === "function") {
    return `med_${globalCrypto.randomUUID()}`;
  }
  return `med_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

// Shared entry for both the create and edit routes.
export function GigEditorPage({ gigId }: { gigId?: string }) {
  const { t } = useTranslation("provider");

  if (!gigId) {
    return <GigEditorForm />;
  }

  return <GigEditorLoader gigId={gigId} title={t("gigs.editor.editTitle")} />;
}

function GigEditorLoader({ gigId, title }: { gigId: string; title: string }) {
  const { t } = useTranslation("provider");
  const { data: gig, isLoading, isError } = useGigQuery(gigId);

  if (isLoading) {
    return (
      <ProviderPage className="max-w-2xl">
        <Skeleton className="h-9 w-48 rounded-lg" />
        <div className="mt-8 space-y-4" aria-busy="true" role="status">
          <span className="sr-only">{title}</span>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </ProviderPage>
    );
  }

  if (isError || !gig) {
    return (
      <ProviderPage className="max-w-2xl">
        <Alert variant="destructive">{t("gigs.editor.errors.notFound")}</Alert>
      </ProviderPage>
    );
  }

  // Key by id so the form resets if the route param changes.
  return <GigEditorForm gig={gig} key={gig.id} />;
}

function GigEditorForm({ gig }: { gig?: ProviderGig }) {
  const { t } = useTranslation("provider");
  const { t: tSeeker } = useTranslation("seeker");
  const router = useRouter();
  const locale = useLocale();
  const resolveError = useValidationErrorMessage();
  const priceLabel = useGigPriceLabel();

  const { data: identity } = useProviderIdentityQuery();
  const { data: categories } = useCategoriesQuery();
  const { data: catalog } = useCatalogServicesQuery();

  const createGig = useCreateGig();
  const updateGig = useUpdateGig(gig?.id ?? "");
  const setStatus = useSetGigStatus();

  const [step, setStep] = useState<Step>("service");
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [submitError, setSubmitError] = useState<string | undefined>(undefined);
  const [areaInput, setAreaInput] = useState("");

  const {
    control,
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<GigFormValues>({
    resolver: zodResolver(gigFormSchema),
    defaultValues: gig ? gigFormDefaults(gig) : emptyGigFormValues(),
  });

  const variants = useFieldArray({ control, name: "variants" });
  const charges = useFieldArray({ control, name: "additionalCharges" });

  const serviceSlug = watch("serviceSlug");
  const pricingModel = watch("pricingModel");
  const serviceAreas = watch("serviceAreas");

  const [category, setCategory] = useState<string>(gig?.categorySlug ?? "");

  const servicesInCategory = useMemo(
    () => (catalog ?? []).filter((entry) => entry.categorySlug === category),
    [catalog, category],
  );

  const categoryName = (slug: string) =>
    tSeeker(`categories.items.${slug}`, { defaultValue: slug });
  const serviceName = (slug: string) => tSeeker(`services.items.${slug}`, { defaultValue: slug });

  const stepIndex = stepOrder.indexOf(step);
  const isEditingPublished = gig?.status === "published";

  // Live publish-readiness for the review step. Structural validity is enforced
  // by the schema on submit; this only surfaces the publishing gate.
  const draftInput = buildGigDraftInput(getValues());
  const publishingGaps = gigPublishingGaps(draftInput);
  const phoneVerified = identity?.verification.phone === "verified";
  const canPublish = publishingGaps.length === 0 && phoneVerified;

  const submitting = createGig.isPending || updateGig.isPending || setStatus.isPending;

  const goNext = async () => {
    const valid = await trigger(stepFields[step]);
    if (valid) {
      setDirection("forward");
      setStep(stepOrder[Math.min(stepIndex + 1, stepOrder.length - 1)]);
    }
  };

  const goBack = () => {
    setDirection("back");
    setStep(stepOrder[Math.max(stepIndex - 1, 0)]);
  };

  const persist = async (values: GigFormValues): Promise<string> => {
    const input = buildGigDraftInput(values);
    if (gig) {
      const updated = await updateGig.mutateAsync(input);
      return updated.id;
    }
    const created = await createGig.mutateAsync(input);
    return created.id;
  };

  const navigateToGig = (id: string) => {
    void router.navigate({ href: getLocalizedPath(`/provider/gigs/${id}`, locale), replace: true });
  };

  // Leaving the editor returns to the gig being edited, or the gig list when
  // creating a new one.
  const exitPath = gig ? `/provider/gigs/${gig.id}` : "/provider/gigs";

  const onSaveDraft = handleSubmit(async (values) => {
    setSubmitError(undefined);
    try {
      const id = await persist(values);
      toastManager.add({
        title: t(gig ? "gigs.toast.updated" : "gigs.toast.created"),
        type: "success",
      });
      navigateToGig(id);
    } catch {
      setSubmitError(t("gigs.editor.errors.generic"));
    }
  });

  const onPublish = handleSubmit(async (values) => {
    setSubmitError(undefined);
    try {
      const id = await persist(values);
      await setStatus.mutateAsync({ gigId: id, status: "published" });
      toastManager.add({
        title: t(gig?.status === "paused" ? "gigs.toast.resumed" : "gigs.toast.published"),
        type: "success",
      });
      navigateToGig(id);
    } catch {
      setSubmitError(t("gigs.editor.errors.generic"));
    }
  });

  const addArea = () => {
    const value = areaInput.trim();
    if (!value || serviceAreas.includes(value) || serviceAreas.length >= 20) {
      setAreaInput("");
      return;
    }
    setValue("serviceAreas", [...serviceAreas, value], { shouldValidate: true });
    setAreaInput("");
  };

  return (
    <ProviderPage className="max-w-2xl">
      <header className="mb-8">
        <ProviderLink
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          to={exitPath}
        >
          <Icon aria-hidden="true" className="size-4" icon={ArrowLeft01Icon} />
          {t(gig ? "gigs.editor.exitToGig" : "gigs.editor.exitToList")}
        </ProviderLink>
        <p className="text-sm font-medium tabular-nums text-muted-foreground">
          {t("gigs.editor.stepProgress", { current: stepIndex + 1, total: stepOrder.length })} ·{" "}
          {t(`gigs.editor.steps.${step}`)}
        </p>
        <div aria-hidden="true" className="mt-3 grid grid-cols-5 gap-1.5">
          {stepOrder.map((item, index) => (
            <span
              className={`h-1 rounded-full transition-colors duration-300 ${
                index <= stepIndex ? "bg-brand-primary" : "bg-muted"
              }`}
              key={item}
            />
          ))}
        </div>
        <h1 className="mt-6 text-app-title">
          {gig ? t("gigs.editor.editTitle") : t("gigs.editor.newTitle")}
        </h1>
        <p className="mt-2 text-pretty text-muted-foreground">
          {gig ? t("gigs.editor.editSubtitle") : t("gigs.editor.newSubtitle")}
        </p>
      </header>

      <div className="flex flex-col gap-6">
        {/* Keyed by step so the wizard-step entrance animation fires once per
            step; data-direction slides it with the navigation direction. */}
        <div className="wizard-step flex flex-col gap-6" data-direction={direction} key={step}>
          {step === "service" ? (
            <div className="flex flex-col gap-6">
              <SectionHeading
                description={t("gigs.editor.service.description")}
                title={t("gigs.editor.service.title")}
              />
              <Field>
                <FieldLabel>{t("gigs.editor.service.categoryLabel")}</FieldLabel>
                <Select
                  onValueChange={(value) => {
                    setCategory(value ?? "");
                    setValue("serviceSlug", "", { shouldValidate: false });
                  }}
                  value={category || undefined}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t("gigs.editor.service.selectCategory")}>
                      {(value) =>
                        value
                          ? categoryName(value as string)
                          : t("gigs.editor.service.selectCategory")
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {(categories ?? []).map((item) => (
                        <SelectItem key={item.slug} value={item.slug}>
                          {categoryName(item.slug)}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Controller
                control={control}
                name="serviceSlug"
                render={({ field }) => (
                  <Field data-invalid={Boolean(errors.serviceSlug)}>
                    <FieldLabel>{t("gigs.editor.service.serviceLabel")}</FieldLabel>
                    <Select
                      disabled={!category}
                      onValueChange={(value) => field.onChange(value ?? "")}
                      value={field.value || undefined}
                    >
                      <SelectTrigger aria-invalid={Boolean(errors.serviceSlug)} className="w-full">
                        <SelectValue
                          placeholder={
                            category
                              ? t("gigs.editor.service.selectService")
                              : t("gigs.editor.service.categoryFirst")
                          }
                        >
                          {(value) =>
                            value
                              ? serviceName(value as string)
                              : category
                                ? t("gigs.editor.service.selectService")
                                : t("gigs.editor.service.categoryFirst")
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {servicesInCategory.map((entry) => (
                            <SelectItem key={entry.slug} value={entry.slug}>
                              {serviceName(entry.slug)}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    {errors.serviceSlug ? (
                      <FieldError>{resolveError(errors.serviceSlug.message)}</FieldError>
                    ) : null}
                  </Field>
                )}
              />
            </div>
          ) : null}

          {step === "details" ? (
            <div className="flex flex-col gap-6">
              <SectionHeading title={t("gigs.editor.details.title")} />
              <Controller
                control={control}
                name="cover"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>{t("gigs.editor.details.cover.label")}</FieldLabel>
                    <CoverImageField onChange={field.onChange} value={field.value} />
                    <p className="text-sm text-muted-foreground">
                      {t("gigs.editor.details.cover.help")}
                    </p>
                  </Field>
                )}
              />
              <ProviderTextField
                description={t("gigs.editor.details.titleHelp")}
                error={resolveError(errors.title?.message)}
                label={t("gigs.editor.details.titleLabel")}
                placeholder={t("gigs.editor.details.titlePlaceholder")}
                {...register("title")}
              />
              <ProviderTextArea
                className="min-h-16"
                error={resolveError(errors.shortDescription?.message)}
                label={t("gigs.editor.details.shortLabel")}
                placeholder={t("gigs.editor.details.shortPlaceholder")}
                {...register("shortDescription")}
              />
              <ProviderTextArea
                className="min-h-32"
                error={resolveError(errors.description?.message)}
                label={t("gigs.editor.details.descriptionLabel")}
                placeholder={t("gigs.editor.details.descriptionPlaceholder")}
                {...register("description")}
              />
              <ProviderTextArea
                error={resolveError(errors.included?.message)}
                label={t("gigs.editor.details.includedLabel")}
                placeholder={t("gigs.editor.details.includedPlaceholder")}
                {...register("included")}
              />
              <ProviderTextArea
                error={resolveError(errors.excluded?.message)}
                label={t("gigs.editor.details.excludedLabel")}
                placeholder={t("gigs.editor.details.excludedPlaceholder")}
                {...register("excluded")}
              />
            </div>
          ) : null}

          {step === "pricing" ? (
            <div className="flex flex-col gap-6">
              <SectionHeading
                description={t("gigs.editor.pricing.description")}
                title={t("gigs.editor.pricing.title")}
              />

              <Controller
                control={control}
                name="pricingModel"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>{t("gigs.editor.pricing.modelLabel")}</FieldLabel>
                    <Select
                      onValueChange={(value) => {
                        const next = (value as GigPricingModel | null) ?? "fixed";
                        field.onChange(next);
                        setValue("priceUnit", defaultUnitForModel(next) ?? undefined);
                      }}
                      value={field.value}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue>
                          {(value) =>
                            t(
                              `gigs.editor.pricing.models.${(value as GigPricingModel | null) ?? "fixed"}`,
                            )
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>{t("gigs.editor.pricing.modelGroup")}</SelectLabel>
                          {pricedModels.map((model) => (
                            <SelectItem key={model} value={model}>
                              {t(`gigs.editor.pricing.models.${model}`)}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                        <SelectSeparator />
                        <SelectGroup>
                          <SelectLabel>{t("gigs.editor.pricing.quoteGroup")}</SelectLabel>
                          {quoteModels.map((model) => (
                            <SelectItem key={model} value={model}>
                              {t(`gigs.editor.pricing.models.${model}`)}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                      {t(`gigs.editor.pricing.modelHelp.${field.value}`)}
                    </p>
                  </Field>
                )}
              />

              {isPricedModel(pricingModel) ? (
                <div className="grid grid-cols-[1fr_auto] gap-4">
                  <ProviderTextField
                    error={resolveError(errors.price?.message)}
                    inputMode="decimal"
                    label={t("gigs.editor.pricing.priceLabel")}
                    placeholder={t("gigs.editor.pricing.pricePlaceholder")}
                    {...register("price")}
                  />
                  <Controller
                    control={control}
                    name="priceUnit"
                    render={({ field }) => (
                      <Field className="w-28">
                        <FieldLabel>{t("gigs.editor.pricing.unitLabel")}</FieldLabel>
                        <Select
                          onValueChange={(value) =>
                            field.onChange((value as GigPriceUnit | null) ?? undefined)
                          }
                          value={field.value}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue>
                              {(value) =>
                                value ? t(`gigs.editor.pricing.units.${value as GigPriceUnit}`) : ""
                              }
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {priceUnits.map((unit) => (
                                <SelectItem key={unit} value={unit}>
                                  {t(`gigs.editor.pricing.units.${unit}`)}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                    )}
                  />
                </div>
              ) : null}

              {/* Options (variants) */}
              <fieldset className="rounded-2xl border border-border p-4">
                <legend className="px-1 text-sm font-medium">
                  {t("gigs.editor.pricing.variants.title")}
                </legend>
                <p className="text-sm text-muted-foreground">
                  {t("gigs.editor.pricing.variants.description")}
                </p>
                <div className="mt-4 flex flex-col gap-4">
                  {variants.fields.map((item, index) => (
                    <div className="rounded-xl bg-muted/40 p-3" key={item.id}>
                      <div className="flex items-start gap-3">
                        <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_8rem]">
                          <ProviderTextField
                            className="bg-background"
                            error={resolveError(errors.variants?.[index]?.name?.message)}
                            label={t("gigs.editor.pricing.variants.nameLabel")}
                            placeholder={t("gigs.editor.pricing.variants.namePlaceholder")}
                            {...register(`variants.${index}.name`)}
                          />
                          <ProviderTextField
                            className="bg-background"
                            error={resolveError(errors.variants?.[index]?.amount?.message)}
                            inputMode="decimal"
                            label={t("gigs.editor.pricing.variants.amountLabel")}
                            {...register(`variants.${index}.amount`)}
                          />
                        </div>
                        <Button
                          aria-label={t("gigs.editor.pricing.variants.remove")}
                          className="mt-6 shrink-0"
                          onClick={() => variants.remove(index)}
                          size="icon-sm"
                          type="button"
                          variant="ghost"
                        >
                          <Icon aria-hidden="true" icon={Cancel01Icon} />
                        </Button>
                      </div>
                      <ProviderTextField
                        className="mt-3 bg-background"
                        label={t("gigs.editor.pricing.variants.descriptionLabel")}
                        placeholder={t("gigs.editor.pricing.variants.descriptionPlaceholder")}
                        {...register(`variants.${index}.description`)}
                      />
                    </div>
                  ))}
                  <Button
                    className="self-start"
                    disabled={variants.fields.length >= 10}
                    onClick={() =>
                      variants.append({ name: "", description: "", amount: "", unit: undefined })
                    }
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Icon aria-hidden="true" icon={AddCircleIcon} />
                    {t("gigs.editor.pricing.variants.add")}
                  </Button>
                </div>
              </fieldset>

              {/* Additional charges */}
              <fieldset className="rounded-2xl border border-border p-4">
                <legend className="px-1 text-sm font-medium">
                  {t("gigs.editor.pricing.charges.title")}
                </legend>
                <p className="text-sm text-muted-foreground">
                  {t("gigs.editor.pricing.charges.description")}
                </p>
                <div className="mt-4 flex flex-col gap-4">
                  {charges.fields.map((item, index) => (
                    <div className="rounded-xl bg-muted/40 p-3" key={item.id}>
                      <div className="flex items-start gap-3">
                        <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_8rem]">
                          <ProviderTextField
                            className="bg-background"
                            error={resolveError(errors.additionalCharges?.[index]?.name?.message)}
                            label={t("gigs.editor.pricing.charges.nameLabel")}
                            placeholder={t("gigs.editor.pricing.charges.namePlaceholder")}
                            {...register(`additionalCharges.${index}.name`)}
                          />
                          <ProviderTextField
                            className="bg-background"
                            error={resolveError(errors.additionalCharges?.[index]?.amount?.message)}
                            inputMode="decimal"
                            label={t("gigs.editor.pricing.charges.amountLabel")}
                            {...register(`additionalCharges.${index}.amount`)}
                          />
                        </div>
                        <Button
                          aria-label={t("gigs.editor.pricing.charges.remove")}
                          className="mt-6 shrink-0"
                          onClick={() => charges.remove(index)}
                          size="icon-sm"
                          type="button"
                          variant="ghost"
                        >
                          <Icon aria-hidden="true" icon={Cancel01Icon} />
                        </Button>
                      </div>
                      <Controller
                        control={control}
                        name={`additionalCharges.${index}.kind`}
                        render={({ field }) => (
                          <Field className="mt-3">
                            <FieldLabel>{t("gigs.editor.pricing.charges.kindLabel")}</FieldLabel>
                            <Select
                              onValueChange={(value) =>
                                field.onChange(
                                  (value as "optional" | "conditional" | null) ?? "optional",
                                )
                              }
                              value={field.value}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue>
                                  {(value) =>
                                    t(
                                      value === "conditional"
                                        ? "gigs.editor.pricing.charges.kindConditional"
                                        : "gigs.editor.pricing.charges.kindOptional",
                                    )
                                  }
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectItem value="optional">
                                    {t("gigs.editor.pricing.charges.kindOptional")}
                                  </SelectItem>
                                  <SelectItem value="conditional">
                                    {t("gigs.editor.pricing.charges.kindConditional")}
                                  </SelectItem>
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </Field>
                        )}
                      />
                    </div>
                  ))}
                  <Button
                    className="self-start"
                    disabled={charges.fields.length >= 10}
                    onClick={() =>
                      charges.append({ name: "", amount: "", kind: "optional", note: "" })
                    }
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Icon aria-hidden="true" icon={AddCircleIcon} />
                    {t("gigs.editor.pricing.charges.add")}
                  </Button>
                </div>
              </fieldset>
            </div>
          ) : null}

          {step === "areas" ? (
            <div className="flex flex-col gap-6">
              <SectionHeading
                description={t("gigs.editor.areas.description")}
                title={t("gigs.editor.areas.title")}
              />
              <Field data-invalid={Boolean(errors.serviceAreas)}>
                <FieldLabel htmlFor="gig-area-input">{t("gigs.editor.areas.label")}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    className="bg-card px-4"
                    id="gig-area-input"
                    onChange={(event) => setAreaInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addArea();
                      }
                    }}
                    placeholder={t("gigs.editor.areas.placeholder")}
                    value={areaInput}
                  />
                  <Button onClick={addArea} type="button" variant="outline">
                    {t("gigs.editor.areas.add")}
                  </Button>
                </div>
                {errors.serviceAreas ? (
                  <FieldError>{resolveError(errors.serviceAreas.message)}</FieldError>
                ) : null}
              </Field>

              {serviceAreas.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {serviceAreas.map((area) => (
                    <li key={area}>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted py-1 pe-1 ps-3 text-sm">
                        {area}
                        <button
                          aria-label={t("gigs.editor.areas.remove", { area })}
                          className="grid size-5 place-items-center rounded-full text-muted-foreground hover:bg-border hover:text-foreground"
                          onClick={() =>
                            setValue(
                              "serviceAreas",
                              serviceAreas.filter((item) => item !== area),
                              { shouldValidate: true },
                            )
                          }
                          type="button"
                        >
                          <Icon aria-hidden="true" className="size-3.5" icon={Cancel01Icon} />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">{t("gigs.editor.areas.empty")}</p>
              )}
            </div>
          ) : null}

          {step === "review" ? (
            <ReviewStep
              canPublish={canPublish}
              categoryName={category ? categoryName(category) : ""}
              gaps={publishingGaps}
              phoneVerified={phoneVerified}
              priceText={priceLabel(draftInput)}
              serviceName={serviceSlug ? serviceName(serviceSlug) : ""}
              values={getValues()}
            />
          ) : null}
        </div>

        {submitError ? <Alert variant="destructive">{submitError}</Alert> : null}

        {/* Navigation + submit actions */}
        <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {stepIndex > 0 ? (
            <Button onClick={goBack} type="button" variant="ghost">
              <Icon icon={ArrowLeft01Icon} />
              {t("gigs.editor.back")}
            </Button>
          ) : (
            <span className="hidden sm:block" />
          )}

          {step === "review" ? (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              {isEditingPublished ? (
                <Button isLoading={submitting} onClick={onSaveDraft} size="lg" type="button">
                  {t("gigs.editor.saveChanges")}
                </Button>
              ) : (
                <>
                  <Button
                    disabled={submitting}
                    onClick={onSaveDraft}
                    type="button"
                    variant="outline"
                  >
                    {t("gigs.editor.saveDraft")}
                  </Button>
                  <Button
                    disabled={!canPublish}
                    isLoading={submitting}
                    onClick={onPublish}
                    size="lg"
                    type="button"
                  >
                    {t("gigs.editor.publish")}
                  </Button>
                </>
              )}
            </div>
          ) : (
            <Button className="sm:min-w-32" onClick={goNext} size="lg" type="button">
              {t("gigs.editor.next")}
              <Icon icon={ArrowRight01Icon} />
            </Button>
          )}
        </div>
      </div>
    </ProviderPage>
  );
}

function CoverImageField({
  value,
  onChange,
}: {
  value: GigMedia | null;
  onChange: (media: GigMedia | null) => void;
}) {
  const { t } = useTranslation("provider");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset the control so selecting the same file again still fires a change.
    event.target.value = "";
    if (!file) {
      return;
    }
    const validationError = validateCoverImageFile(file);
    if (validationError) {
      toastManager.add({
        title: t(`gigs.editor.details.cover.${validationError}`),
        type: "error",
      });
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onChange({ id: createMediaId(), dataUrl, name: file.name });
    } catch {
      toastManager.add({ title: t("gigs.editor.details.cover.readError"), type: "error" });
    }
  };

  return (
    <div>
      {value ? (
        <div className="relative overflow-hidden rounded-2xl border border-border">
          {/* Provider-authored cover image (mock: held as a data URL). */}
          <img
            alt={t("gigs.editor.details.cover.previewAlt")}
            className="aspect-[5/2] w-full object-cover"
            src={value.dataUrl}
          />
          <div className="absolute end-3 top-3 flex gap-2">
            <Button
              onClick={() => inputRef.current?.click()}
              size="sm"
              type="button"
              variant="secondary"
            >
              <Icon aria-hidden="true" icon={PencilEdit02Icon} />
              {t("gigs.editor.details.cover.change")}
            </Button>
            <Button
              aria-label={t("gigs.editor.details.cover.remove")}
              onClick={() => onChange(null)}
              size="icon-sm"
              type="button"
              variant="secondary"
            >
              <Icon aria-hidden="true" icon={Cancel01Icon} />
            </Button>
          </div>
        </div>
      ) : (
        <button
          className="flex aspect-[5/2] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 text-sm text-muted-foreground transition-colors hover:border-brand-primary/50 hover:text-foreground"
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          <Icon aria-hidden="true" className="size-6" icon={ImageAdd02Icon} />
          {t("gigs.editor.details.cover.add")}
        </button>
      )}
      <input
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => void handleFile(event)}
        ref={inputRef}
        tabIndex={-1}
        type="file"
      />
    </div>
  );
}

function SectionHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h2 className="text-app-section">{title}</h2>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    </div>
  );
}

function ReviewStep({
  values,
  serviceName,
  categoryName,
  priceText,
  gaps,
  phoneVerified,
  canPublish,
}: {
  values: GigFormValues;
  serviceName: string;
  categoryName: string;
  priceText: string;
  gaps: string[];
  phoneVerified: boolean;
  canPublish: boolean;
}) {
  const { t } = useTranslation("provider");
  const locale = useLocale();

  const missing = [
    ...gaps.map((gap) => t(`gigs.editor.review.missing.${gap}`, { defaultValue: gap })),
    ...(phoneVerified ? [] : [t("gigs.editor.review.missing.phone")]),
  ];

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading
        description={t("gigs.editor.review.description")}
        title={t("gigs.editor.review.title")}
      />

      <dl className="divide-y divide-border rounded-2xl border border-border bg-card px-4">
        <ReviewRow
          label={t("gigs.editor.steps.service")}
          value={`${categoryName} · ${serviceName}`}
        />
        <ReviewRow label={t("gigs.editor.details.titleLabel")} value={values.title || "—"} />
        <ReviewRow label={t("gigs.editor.pricing.title")} value={priceText} />
        <ReviewRow
          label={t("gigs.editor.steps.areas")}
          value={values.serviceAreas.length > 0 ? values.serviceAreas.join(", ") : "—"}
        />
        {values.variants.length > 0 ? (
          <ReviewRow
            label={t("gigs.editor.pricing.variants.title")}
            value={values.variants
              .map(
                (variant) => `${variant.name} · ${formatTaka(locale, Number(variant.amount) || 0)}`,
              )
              .join(", ")}
          />
        ) : null}
      </dl>

      {canPublish ? (
        <Alert>
          <span className="font-medium">{t("gigs.editor.review.readyTitle")}</span>{" "}
          {t("gigs.editor.review.readyBody")}
        </Alert>
      ) : (
        <div className="rounded-2xl border border-warning/40 bg-warning-soft/50 p-4">
          <p className="text-sm font-medium text-warning-foreground">
            {t("gigs.editor.review.missingTitle")}
          </p>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-warning-foreground">
            {missing.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium text-foreground sm:text-right">{value}</dd>
    </div>
  );
}
