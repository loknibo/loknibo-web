import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useId, useMemo, useRef, useState } from "react";

import {
  ArrowLeft01Icon,
  ImageAdd02Icon,
  MultiplicationSignIcon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { Skeleton } from "@/components/ui/skeleton";
import { toastManager } from "@/components/ui/toast";
import { getLocalizedPath } from "@/i18n/locale-utils";
import type { Locale } from "@/i18n/locales";
import { useLocale } from "@/i18n/use-locale";
import { formatTaka } from "@/utils/locale-formatters";

import { ServicePrice } from "../components/service-price";
import { useCatalogServicesQuery, useProviderQuery } from "../hooks/use-seeker-discovery";
import { useCreateRequest } from "../hooks/use-seeker-requests";
import { useSeekerLocation } from "../location/seeker-location-context";
import type { ProviderProfile, ProviderServiceOffering, ServiceCatalogEntry } from "../types";

import { OpenRequestMatches } from "./open-request-matches";
import {
  createEmptyDraft,
  draftToInput,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS,
  MAX_DESCRIPTION_LENGTH,
  MIN_DESCRIPTION_LENGTH,
  type PreferredTime,
  preferredTimeValues,
  type RequestDraft,
  type RequestDraftItem,
  requestDraftSchema,
} from "./request-form";
import type { RequestAttachment } from "./types";

const routeApi = getRouteApi("/$locale/_authenticated/seeker/requests/new");

const STEPS = ["service", "details", "location", "schedule", "review"] as const;
type StepName = (typeof STEPS)[number];

const IMAGE_TYPE_PREFIX = "image/";

function formatMegabytes(bytes: number): string {
  return `${Math.round(bytes / (1024 * 1024))}MB`;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("read-failed"));
    reader.readAsDataURL(file);
  });
}

// Groups rows by their category slug, preserving input order (the backend
// boundary orders offerings and the catalog by the category seed), so a direct
// provider's or the open catalog's services render category by category.
function groupByCategory<T extends { categorySlug: string }>(
  rows: T[],
  floatCategory?: string,
): Array<{ categorySlug: string; rows: T[] }> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const existing = groups.get(row.categorySlug);
    if (existing) {
      existing.push(row);
    } else {
      groups.set(row.categorySlug, [row]);
    }
  }
  const entries = Array.from(groups, ([categorySlug, groupRows]) => ({
    categorySlug,
    rows: groupRows,
  }));
  if (floatCategory) {
    entries.sort((a, b) => {
      if (a.categorySlug === floatCategory) {
        return -1;
      }
      if (b.categorySlug === floatCategory) {
        return 1;
      }
      return 0;
    });
  }
  return entries;
}

export function SeekerRequestNewPage() {
  const { providerId, category } = routeApi.useSearch();
  const { data: provider, isLoading: providerLoading } = useProviderQuery(providerId ?? "", {
    enabled: Boolean(providerId),
  });

  // Wait for the provider lookup on the direct journey so the header can name
  // the provider and the service step can list their offerings.
  if (providerId && providerLoading) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-6">
        <Skeleton className="h-10 w-40 rounded-2xl" />
        <Skeleton className="mt-4 h-80 rounded-2xl" />
      </div>
    );
  }

  return <RequestForm initialCategory={category ?? null} provider={provider ?? null} />;
}

function RequestForm({
  provider,
  initialCategory,
}: {
  provider: ProviderProfile | null;
  initialCategory: string | null;
}) {
  const { t } = useTranslation(["seeker", "common"]);
  const router = useRouter();
  const locale = useLocale();
  const { location, savedLabel } = useSeekerLocation();
  const createRequest = useCreateRequest();

  const isDirect = provider !== null;
  const { data: catalog } = useCatalogServicesQuery({ enabled: !isDirect });

  const [draft, setDraft] = useState<RequestDraft>(() =>
    createEmptyDraft({
      type: isDirect ? "direct" : "open",
      providerId: provider?.id ?? null,
      locationLabel: location?.label ?? "",
    }),
  );
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);

  const stepName: StepName = STEPS[step];
  const descriptionTrimmed = draft.description.trim();

  const toggleOffering = (offering: ProviderServiceOffering) =>
    setDraft((prev) => {
      const exists = prev.items.some((item) => item.offeringId === offering.id);
      if (exists) {
        return { ...prev, items: prev.items.filter((item) => item.offeringId !== offering.id) };
      }
      const next: RequestDraftItem = {
        offeringId: offering.id,
        serviceSlug: offering.serviceSlug,
        categorySlug: offering.categorySlug,
        pricingType: offering.pricingType,
        price: offering.price,
        priceUnit: offering.priceUnit,
        note: "",
      };
      return { ...prev, items: [...prev.items, next] };
    });

  const toggleCatalog = (entry: ServiceCatalogEntry) =>
    setDraft((prev) => {
      const exists = prev.items.some((item) => item.serviceSlug === entry.slug);
      if (exists) {
        return { ...prev, items: prev.items.filter((item) => item.serviceSlug !== entry.slug) };
      }
      const next: RequestDraftItem = {
        offeringId: null,
        serviceSlug: entry.slug,
        categorySlug: entry.categorySlug,
        pricingType: null,
        price: null,
        priceUnit: null,
        note: "",
      };
      return { ...prev, items: [...prev.items, next] };
    });

  // Which fields each step is responsible for, so "Continue" only gates on what
  // the current step collects. The final submit validates the whole draft.
  const stepErrors = useMemo(() => {
    const errors: Partial<Record<"items" | "description" | "location" | "date" | "time", string>> =
      {};
    if (stepName === "service" && draft.items.length === 0) {
      errors.items = t("seeker:requestForm.errors.items");
    }
    if (stepName === "details") {
      if (descriptionTrimmed.length < MIN_DESCRIPTION_LENGTH) {
        errors.description = t("seeker:requestForm.errors.descriptionShort");
      } else if (descriptionTrimmed.length > MAX_DESCRIPTION_LENGTH) {
        errors.description = t("seeker:requestForm.errors.descriptionLong");
      }
    }
    if (stepName === "location" && !draft.location.label.trim()) {
      errors.location = t("seeker:requestForm.errors.location");
    }
    if (stepName === "schedule" && draft.scheduleType === "scheduled") {
      if (!draft.preferredDate) {
        errors.date = t("seeker:requestForm.errors.date");
      }
      if (!draft.preferredTime) {
        errors.time = t("seeker:requestForm.errors.time");
      }
    }
    return errors;
  }, [stepName, draft, descriptionTrimmed, t]);

  const stepValid = Object.keys(stepErrors).length === 0;

  const update = (patch: Partial<RequestDraft>) => setDraft((prev) => ({ ...prev, ...patch }));
  const updateLocation = (patch: Partial<RequestDraft["location"]>) =>
    setDraft((prev) => ({ ...prev, location: { ...prev.location, ...patch } }));

  const goNext = () => {
    if (!stepValid) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    setStep((value) => Math.min(value + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setShowErrors(false);
    setStep((value) => Math.max(value - 1, 0));
  };

  const goToStep = (target: StepName) => {
    setShowErrors(false);
    setStep(STEPS.indexOf(target));
  };

  const submit = () => {
    const parsed = requestDraftSchema.safeParse(draft);
    if (!parsed.success) {
      setShowErrors(true);
      return;
    }
    createRequest.mutate(draftToInput(draft), {
      onSuccess: (request) => {
        toastManager.add({ title: t("seeker:requestForm.successToast"), type: "success" });
        // The draft is intentionally left intact until navigation so a failed
        // submit never discards the user's input.
        void router.navigate({ href: getLocalizedPath(`/seeker/requests/${request.id}`, locale) });
      },
    });
  };

  const addAttachments = async (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }
    const remaining = MAX_ATTACHMENTS - draft.attachments.length;
    const selected = Array.from(files).slice(0, Math.max(remaining, 0));

    // Validate synchronously, then read the accepted files in parallel so a
    // batch of photos doesn't decode one after another.
    const accepted = selected.filter((file) => {
      if (!file.type.startsWith(IMAGE_TYPE_PREFIX)) {
        toastManager.add({
          title: t("seeker:requestForm.errors.attachmentType", { name: file.name }),
          type: "error",
        });
        return false;
      }
      if (file.size > MAX_ATTACHMENT_BYTES) {
        toastManager.add({
          title: t("seeker:requestForm.errors.attachmentTooLarge", {
            name: file.name,
            max: formatMegabytes(MAX_ATTACHMENT_BYTES),
          }),
          type: "error",
        });
        return false;
      }
      return true;
    });

    const results = await Promise.all(
      accepted.map(async (file, index): Promise<RequestAttachment | null> => {
        try {
          const dataUrl = await readAsDataUrl(file);
          return {
            id: `${Date.now()}-${index}-${file.name}`,
            name: file.name,
            dataUrl,
            size: file.size,
          };
        } catch {
          // A file that fails to read is skipped; the user can retry adding it.
          return null;
        }
      }),
    );
    const added = results.filter((item): item is RequestAttachment => item !== null);

    if (added.length > 0) {
      setDraft((prev) => ({
        ...prev,
        attachments: [...prev.attachments, ...added].slice(0, MAX_ATTACHMENTS),
      }));
    }
  };

  const removeAttachment = (id: string) =>
    setDraft((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((item) => item.id !== id),
    }));

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-6 sm:py-10">
      <div className="flex items-center gap-2">
        <Button
          aria-label={t("seeker:requestForm.back")}
          render={<LocalizedLink to="/seeker/requests" />}
          size="icon-sm"
          variant="ghost"
        >
          <Icon aria-hidden="true" icon={ArrowLeft01Icon} />
        </Button>
        <p className="text-sm font-medium text-muted-foreground">
          {t("seeker:requestForm.stepCounter", { current: step + 1, total: STEPS.length })}
        </p>
      </div>

      <h1 className="mt-3 text-2xl font-semibold tracking-tight">
        {isDirect ? t("seeker:requestForm.directTitle") : t("seeker:requestForm.openTitle")}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {isDirect && provider
          ? t("seeker:requestForm.directSubtitle", { provider: provider.name })
          : t("seeker:requestForm.openSubtitle")}
      </p>

      <StepIndicator current={step} />

      <Card className="mt-5 gap-5 p-5 sm:p-6">
        {stepName === "service" ? (
          isDirect && provider ? (
            <DirectServiceStep
              error={showErrors ? stepErrors.items : undefined}
              locale={locale}
              offerings={provider.offerings}
              onToggle={toggleOffering}
              selectedOfferingIds={draft.items.map((item) => item.offeringId)}
            />
          ) : (
            <OpenServiceStep
              catalog={catalog}
              error={showErrors ? stepErrors.items : undefined}
              initialCategory={initialCategory}
              onToggle={toggleCatalog}
              selectedSlugs={draft.items.map((item) => item.serviceSlug)}
            />
          )
        ) : null}

        {stepName === "details" ? (
          <DetailsStep
            attachments={draft.attachments}
            description={draft.description}
            descriptionError={showErrors ? stepErrors.description : undefined}
            onAddFiles={(files) => void addAttachments(files)}
            onDescriptionChange={(value) => update({ description: value })}
            onRemoveAttachment={removeAttachment}
          />
        ) : null}

        {stepName === "location" ? (
          <LocationStep
            draft={draft}
            error={showErrors ? stepErrors.location : undefined}
            onChange={updateLocation}
            onUseSaved={() => updateLocation({ label: savedLabel ?? "" })}
            savedLabel={savedLabel}
          />
        ) : null}

        {stepName === "schedule" ? (
          <ScheduleStep
            dateError={showErrors ? stepErrors.date : undefined}
            draft={draft}
            onChange={update}
            timeError={showErrors ? stepErrors.time : undefined}
          />
        ) : null}

        {stepName === "review" ? (
          <ReviewStep
            area={location?.label ?? null}
            draft={draft}
            isOpen={!isDirect}
            locale={locale}
            onEditServices={() => goToStep("service")}
            providerName={provider?.name ?? null}
          />
        ) : null}
      </Card>

      {createRequest.isError ? (
        <div className="mt-4">
          <ErrorState
            dismissLabel={t("common:dismiss")}
            message={t("seeker:requestForm.submitError")}
            onDismiss={() => createRequest.reset()}
            title={t("seeker:requestForm.submitErrorTitle")}
          />
        </div>
      ) : null}

      <div className="mt-5 flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button onClick={goBack} type="button" variant="ghost">
            {t("seeker:requestForm.back")}
          </Button>
        ) : (
          <span />
        )}

        {stepName === "review" ? (
          <Button isLoading={createRequest.isPending} onClick={submit} type="button">
            {createRequest.isPending
              ? t("seeker:requestForm.submitting")
              : t("seeker:requestForm.submit")}
          </Button>
        ) : (
          <Button onClick={goNext} type="button">
            {t("seeker:requestForm.next")}
          </Button>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        {t("seeker:requestForm.review.disclaimer")}
      </p>
    </div>
  );
}

function StepIndicator({ current }: { current: number }) {
  const { t } = useTranslation("seeker");
  return (
    <ol className="mt-5 flex items-center gap-1.5" aria-label={t("requestForm.steps.review")}>
      {STEPS.map((name, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li className="flex flex-1 flex-col gap-1.5" key={name}>
            <span
              aria-hidden="true"
              className={cn(
                "h-1.5 rounded-full transition-colors",
                active || done ? "bg-brand-primary" : "bg-muted",
              )}
            />
            <span
              className={cn(
                "text-xs",
                active ? "font-medium text-foreground" : "text-muted-foreground",
              )}
            >
              {t(`requestForm.steps.${name}`)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function CategoryHeading({ slug }: { slug: string }) {
  const { t } = useTranslation("seeker");
  return (
    <h3 className="mb-2 text-sm font-medium text-muted-foreground">
      {t(`categories.items.${slug}` as "categories.items.cleaning", { defaultValue: slug })}
    </h3>
  );
}

// A selectable service row shared by the direct and open selectors: a toggle
// button with a check indicator, the localized service name, and optional
// pricing on the right.
function ServiceOptionRow({
  selected,
  name,
  onToggle,
  pricing,
}: {
  selected: boolean;
  name: string;
  onToggle: () => void;
  pricing?: React.ReactNode;
}) {
  return (
    <button
      aria-pressed={selected}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-start transition-colors",
        selected ? "border-brand-primary bg-brand-soft/40" : "border-input hover:bg-input/40",
      )}
      onClick={onToggle}
      type="button"
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
          selected ? "border-brand-primary bg-brand-primary text-white" : "border-input",
        )}
      >
        {selected ? <Icon className="size-3.5" icon={Tick02Icon} strokeWidth={2.5} /> : null}
      </span>
      <span className={cn("min-w-0 flex-1 text-sm font-medium", selected && "text-brand-primary")}>
        {name}
      </span>
      {pricing ? <span className="shrink-0">{pricing}</span> : null}
    </button>
  );
}

function DirectServiceStep({
  offerings,
  selectedOfferingIds,
  onToggle,
  locale,
  error,
}: {
  offerings: ProviderServiceOffering[];
  selectedOfferingIds: Array<string | null>;
  onToggle: (offering: ProviderServiceOffering) => void;
  locale: Locale;
  error: string | undefined;
}) {
  const { t } = useTranslation("seeker");
  const selected = new Set(selectedOfferingIds);
  const groups = groupByCategory(offerings);

  return (
    <fieldset>
      <legend className="text-lg font-semibold tracking-tight">
        {t("requestForm.service.title")}
      </legend>
      <p className="mt-1 text-sm text-muted-foreground">{t("requestForm.service.directHelp")}</p>

      {offerings.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("requestForm.service.noOfferings")}</p>
      ) : (
        <div className="mt-4 space-y-5">
          {groups.map((group) => (
            <div key={group.categorySlug}>
              <CategoryHeading slug={group.categorySlug} />
              <div className="space-y-2">
                {group.rows.map((offering) => (
                  <ServiceOptionRow
                    key={offering.id}
                    name={t(`services.items.${offering.serviceSlug}` as "services.items.wiring", {
                      defaultValue: offering.serviceSlug,
                    })}
                    onToggle={() => onToggle(offering)}
                    pricing={<ServicePrice locale={locale} pricing={offering} />}
                    selected={selected.has(offering.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {error ? <FieldError className="mt-3">{error}</FieldError> : null}
    </fieldset>
  );
}

function OpenServiceStep({
  catalog,
  selectedSlugs,
  onToggle,
  initialCategory,
  error,
}: {
  catalog: ServiceCatalogEntry[] | undefined;
  selectedSlugs: string[];
  onToggle: (entry: ServiceCatalogEntry) => void;
  initialCategory: string | null;
  error: string | undefined;
}) {
  const { t } = useTranslation("seeker");
  const searchId = useId();
  const [query, setQuery] = useState("");
  const selected = new Set(selectedSlugs);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!catalog) {
      return [];
    }
    if (!normalizedQuery) {
      return catalog;
    }
    return catalog.filter((entry) => {
      const name = t(`services.items.${entry.slug}` as "services.items.wiring", {
        defaultValue: entry.slug,
      }).toLowerCase();
      return name.includes(normalizedQuery) || entry.slug.includes(normalizedQuery);
    });
  }, [catalog, normalizedQuery, t]);

  const groups = groupByCategory(filtered, initialCategory ?? undefined);

  return (
    <fieldset>
      <legend className="text-lg font-semibold tracking-tight">
        {t("requestForm.service.title")}
      </legend>
      <p className="mt-1 text-sm text-muted-foreground">{t("requestForm.service.openHelp")}</p>

      <div className="relative mt-4">
        <Icon
          aria-hidden="true"
          className="-translate-y-1/2 absolute inset-s-3 top-1/2 size-4 text-muted-foreground"
          icon={Search01Icon}
        />
        <Input
          aria-label={t("requestForm.service.searchLabel")}
          className="ps-10"
          id={searchId}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("requestForm.service.searchPlaceholder")}
          type="search"
          value={query}
        />
      </div>

      {catalog === undefined ? (
        <div className="mt-4 space-y-2" aria-busy="true">
          <Skeleton className="h-12 rounded-2xl" />
          <Skeleton className="h-12 rounded-2xl" />
          <Skeleton className="h-12 rounded-2xl" />
        </div>
      ) : groups.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("requestForm.service.noMatches")}</p>
      ) : (
        <div className="mt-4 space-y-5">
          {groups.map((group) => (
            <div key={group.categorySlug}>
              <CategoryHeading slug={group.categorySlug} />
              <div className="space-y-2">
                {group.rows.map((entry) => (
                  <ServiceOptionRow
                    key={entry.id}
                    name={t(`services.items.${entry.slug}` as "services.items.wiring", {
                      defaultValue: entry.slug,
                    })}
                    onToggle={() => onToggle(entry)}
                    selected={selected.has(entry.slug)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {error ? <FieldError className="mt-3">{error}</FieldError> : null}
    </fieldset>
  );
}

function DetailsStep({
  description,
  onDescriptionChange,
  descriptionError,
  attachments,
  onAddFiles,
  onRemoveAttachment,
}: {
  description: string;
  onDescriptionChange: (value: string) => void;
  descriptionError: string | undefined;
  attachments: RequestAttachment[];
  onAddFiles: (files: FileList | null) => void;
  onRemoveAttachment: (id: string) => void;
}) {
  const { t } = useTranslation("seeker");
  const descriptionId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const atLimit = attachments.length >= MAX_ATTACHMENTS;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{t("requestForm.details.title")}</h2>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={descriptionId}>{t("requestForm.details.descriptionLabel")}</Label>
        <textarea
          aria-invalid={descriptionError ? true : undefined}
          className={cn(
            "min-h-32 w-full rounded-2xl border border-input bg-input/30 px-3 py-2 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[1px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm",
          )}
          id={descriptionId}
          maxLength={MAX_DESCRIPTION_LENGTH}
          onChange={(event) => onDescriptionChange(event.target.value)}
          placeholder={t("requestForm.details.descriptionPlaceholder")}
          value={description}
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{t("requestForm.details.descriptionHelp", { min: MIN_DESCRIPTION_LENGTH })}</span>
          <span>
            {t("requestForm.details.charCount", {
              count: description.length,
              max: MAX_DESCRIPTION_LENGTH,
            })}
          </span>
        </div>
        {descriptionError ? <FieldError>{descriptionError}</FieldError> : null}
      </div>

      <div className="space-y-2">
        <Label>{t("requestForm.details.photosLabel")}</Label>
        <p className="text-xs text-muted-foreground">
          {t("requestForm.details.photosHelp", { max: MAX_ATTACHMENTS })}
        </p>
        {attachments.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {attachments.map((attachment) => (
              <li className="relative" key={attachment.id}>
                <img
                  alt={attachment.name}
                  className="size-20 rounded-xl border border-border object-cover"
                  src={attachment.dataUrl}
                />
                <button
                  aria-label={t("requestForm.details.removePhoto")}
                  className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-foreground text-background shadow-sm"
                  onClick={() => onRemoveAttachment(attachment.id)}
                  type="button"
                >
                  <Icon aria-hidden="true" className="size-3.5" icon={MultiplicationSignIcon} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <input
          accept="image/*"
          className="sr-only"
          multiple
          onChange={(event) => {
            onAddFiles(event.target.files);
            event.target.value = "";
          }}
          ref={fileInputRef}
          type="file"
        />
        <Button
          className="w-full sm:w-auto"
          disabled={atLimit}
          onClick={() => fileInputRef.current?.click()}
          type="button"
          variant="outline"
        >
          <Icon aria-hidden="true" icon={ImageAdd02Icon} />
          {t("requestForm.details.addPhoto")}
        </Button>
        {attachments.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            {t("requestForm.details.photoCount", {
              count: attachments.length,
              max: MAX_ATTACHMENTS,
            })}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function LocationStep({
  draft,
  onChange,
  onUseSaved,
  savedLabel,
  error,
}: {
  draft: RequestDraft;
  onChange: (patch: Partial<RequestDraft["location"]>) => void;
  onUseSaved: () => void;
  savedLabel: string | null;
  error: string | undefined;
}) {
  const { t } = useTranslation("seeker");
  const labelId = useId();
  const houseId = useId();
  const roadId = useId();
  const landmarkId = useId();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{t("requestForm.location.title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("requestForm.location.privacyNote")}
        </p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={labelId}>{t("requestForm.location.labelLabel")}</Label>
          {savedLabel ? (
            <Button
              className="h-auto px-0 text-brand-primary"
              onClick={onUseSaved}
              size="sm"
              type="button"
              variant="link"
            >
              {t("requestForm.location.useSaved")}
            </Button>
          ) : null}
        </div>
        <Input
          aria-invalid={error ? true : undefined}
          id={labelId}
          onChange={(event) => onChange({ label: event.target.value })}
          placeholder={t("requestForm.location.labelPlaceholder")}
          value={draft.location.label}
        />
        {error ? <FieldError>{error}</FieldError> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={houseId}>{t("requestForm.location.houseLabel")}</Label>
          <Input
            id={houseId}
            onChange={(event) => onChange({ houseNumber: event.target.value })}
            value={draft.location.houseNumber}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={roadId}>{t("requestForm.location.roadLabel")}</Label>
          <Input
            id={roadId}
            onChange={(event) => onChange({ roadNumber: event.target.value })}
            value={draft.location.roadNumber}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={landmarkId}>{t("requestForm.location.landmarkLabel")}</Label>
        <Input
          id={landmarkId}
          onChange={(event) => onChange({ landmark: event.target.value })}
          value={draft.location.landmark}
        />
      </div>
    </div>
  );
}

function ScheduleStep({
  draft,
  onChange,
  dateError,
  timeError,
}: {
  draft: RequestDraft;
  onChange: (patch: Partial<RequestDraft>) => void;
  dateError: string | undefined;
  timeError: string | undefined;
}) {
  const { t } = useTranslation("seeker");
  const dateId = useId();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{t("requestForm.schedule.title")}</h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ScheduleOption
          active={draft.scheduleType === "flexible"}
          description={t("requestForm.schedule.flexibleHint")}
          onSelect={() => onChange({ scheduleType: "flexible" })}
          title={t("requestForm.schedule.flexible")}
        />
        <ScheduleOption
          active={draft.scheduleType === "scheduled"}
          description={t("requestForm.schedule.scheduledHint")}
          onSelect={() => onChange({ scheduleType: "scheduled" })}
          title={t("requestForm.schedule.scheduled")}
        />
      </div>

      {draft.scheduleType === "scheduled" ? (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor={dateId}>{t("requestForm.schedule.dateLabel")}</Label>
            <Input
              aria-invalid={dateError ? true : undefined}
              id={dateId}
              min={today}
              onChange={(event) => onChange({ preferredDate: event.target.value })}
              type="date"
              value={draft.preferredDate}
            />
            {dateError ? <FieldError>{dateError}</FieldError> : null}
          </div>

          <div className="space-y-1.5">
            <Label>{t("requestForm.schedule.timeLabel")}</Label>
            <SegmentedControl>
              {preferredTimeValues.map((value) => (
                <SegmentedControlItem
                  aria-current={draft.preferredTime === value ? "page" : undefined}
                  key={value}
                  onClick={() => onChange({ preferredTime: value as PreferredTime })}
                >
                  {t(`requestForm.schedule.time.${value}`)}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
            {timeError ? <FieldError>{timeError}</FieldError> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ScheduleOption({
  active,
  title,
  description,
  onSelect,
}: {
  active: boolean;
  title: string;
  description: string;
  onSelect: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        "rounded-2xl border px-4 py-3 text-left transition-colors",
        active ? "border-brand-primary bg-brand-soft/40" : "border-input hover:bg-input/40",
      )}
      onClick={onSelect}
      type="button"
    >
      <span className={cn("block font-medium", active && "text-brand-primary")}>{title}</span>
      <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>
    </button>
  );
}

function ReviewStep({
  draft,
  providerName,
  isOpen,
  area,
  locale,
  onEditServices,
}: {
  draft: RequestDraft;
  providerName: string | null;
  isOpen: boolean;
  area: string | null;
  locale: Locale;
  onEditServices: () => void;
}) {
  const { t } = useTranslation("seeker");

  const scheduleText =
    draft.scheduleType === "flexible"
      ? t("requestForm.review.flexible")
      : `${draft.preferredDate} · ${t(`requestForm.schedule.time.${draft.preferredTime || "morning"}`)}`;

  const locationParts = [
    draft.location.houseNumber.trim(),
    draft.location.roadNumber.trim(),
    draft.location.landmark.trim(),
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold tracking-tight">{t("requestForm.review.title")}</h2>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium text-muted-foreground">
            {t("requestForm.review.servicesTitle")}
          </h3>
          <Button
            className="h-auto px-0 text-brand-primary"
            onClick={onEditServices}
            size="sm"
            type="button"
            variant="link"
          >
            {t("requestForm.review.editServices")}
          </Button>
        </div>
        <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
          {draft.items.map((item) => (
            <li
              className="grid grid-cols-[1fr_auto] items-start gap-x-4 px-4 py-3 sm:px-5"
              key={item.offeringId ?? item.serviceSlug}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {t(`services.items.${item.serviceSlug}` as "services.items.wiring", {
                    defaultValue: item.serviceSlug,
                  })}
                </p>
                {item.note.trim() ? (
                  <p className="mt-0.5 text-sm text-muted-foreground">{item.note.trim()}</p>
                ) : null}
              </div>
              <ServicePrice locale={locale} pricing={item} />
            </li>
          ))}
        </ul>
        <PricingSummary draft={draft} locale={locale} />
      </div>

      {isOpen ? (
        <OpenRequestMatches
          area={area}
          serviceSlugs={draft.items.map((item) => item.serviceSlug)}
        />
      ) : null}

      <dl className="divide-y divide-border text-sm">
        {providerName ? (
          <ReviewRow label={t("requestForm.review.provider")} value={providerName} />
        ) : null}
        <ReviewRow label={t("requestForm.review.description")} value={draft.description.trim()} />
        {draft.attachments.length > 0 ? (
          <ReviewRow
            label={t("requestForm.review.photos")}
            value={t("requestForm.review.photoCount", { count: draft.attachments.length })}
          />
        ) : null}
        <ReviewRow
          label={t("requestForm.review.location")}
          value={
            locationParts.length > 0
              ? `${draft.location.label.trim()} (${locationParts.join(", ")})`
              : draft.location.label.trim()
          }
        />
        <ReviewRow label={t("requestForm.review.schedule")} value={scheduleText} />
      </dl>
    </div>
  );
}

// Summarizes request pricing without a misleading single total: fixed services
// are summed as a known amount, starting services are summed separately as a
// minimum, quote-required and not-yet-priced (open) services are counted, and a
// note explains that starting prices and quotes are confirmed by the provider.
function PricingSummary({ draft, locale }: { draft: RequestDraft; locale: Locale }) {
  const { t } = useTranslation("seeker");

  const fixedTotal = draft.items
    .filter((item) => item.pricingType === "fixed" && item.price !== null)
    .reduce((sum, item) => sum + (item.price ?? 0), 0);
  const startingTotal = draft.items
    .filter((item) => item.pricingType === "starting" && item.price !== null)
    .reduce((sum, item) => sum + (item.price ?? 0), 0);
  const quoteCount = draft.items.filter((item) => item.pricingType === "quote").length;
  const pendingCount = draft.items.filter((item) => item.pricingType === null).length;

  const hasFixed = fixedTotal > 0;
  const hasStarting = startingTotal > 0;

  return (
    <div className="rounded-2xl bg-muted/50 px-4 py-3 text-sm">
      {hasFixed ? (
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">{t("requestForm.review.fixedTotalLabel")}</span>
          <span className="font-semibold tabular-nums">{formatTaka(locale, fixedTotal)}</span>
        </div>
      ) : null}
      {hasStarting ? (
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-muted-foreground">
            {t("requestForm.review.startingTotalLabel")}
          </span>
          <span className="font-semibold tabular-nums">
            {t("providers.from", { price: formatTaka(locale, startingTotal) })}
          </span>
        </div>
      ) : null}
      {quoteCount > 0 ? (
        <p className="mt-1 text-muted-foreground">
          {t("requestForm.review.quoteCount", { count: quoteCount })}
        </p>
      ) : null}
      {pendingCount > 0 ? (
        <p className="mt-1 text-muted-foreground">{t("requestForm.review.openPricingNote")}</p>
      ) : null}
      {hasStarting || quoteCount > 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">{t("requestForm.review.pricingNote")}</p>
      ) : null}
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 first:pt-0 sm:flex-row sm:gap-4">
      <dt className="shrink-0 font-medium text-muted-foreground sm:w-32">{label}</dt>
      <dd className="min-w-0 whitespace-pre-wrap">{value}</dd>
    </div>
  );
}
