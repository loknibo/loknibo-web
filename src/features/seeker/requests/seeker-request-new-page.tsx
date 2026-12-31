import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import {
  ArrowLeft01Icon,
  ImageAdd02Icon,
  MultiplicationSignIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { DatePicker } from "@/components/common/date-picker";
import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toastManager } from "@/components/ui/toast";
import { getLocalizedPath } from "@/i18n/locale-utils";
import type { Locale } from "@/i18n/locales";
import { useLocale } from "@/i18n/use-locale";
import { formatClockTime, formatDate, formatTaka } from "@/utils/locale-formatters";

import { ServicePrice } from "../components/service-price";
import { useCatalogServicesQuery, useProviderQuery } from "../hooks/use-seeker-discovery";
import { useCreateRequest } from "../hooks/use-seeker-requests";
import { useSeekerLocation } from "../location/seeker-location-context";
import type { ProviderProfile } from "../types";

import { OpenRequestMatches } from "./open-request-matches";
import {
  countGraphemes,
  createEmptyDraft,
  draftToInput,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS,
  MAX_DESCRIPTION_LENGTH,
  MAX_ITEMS,
  MAX_TITLE_LENGTH,
  MIN_DESCRIPTION_LENGTH,
  MIN_TITLE_LENGTH,
  type RequestDraft,
  type RequestDraftItem,
  requestDraftSchema,
  scheduleTimeOptions,
  TITLE_COUNTER_THRESHOLD,
  timeOfDayBucket,
} from "./request-form";
import { ServiceSelector } from "./service-selector";
import type { RequestAttachment } from "./types";

const routeApi = getRouteApi("/$locale/_authenticated/seeker/requests/new");

const STEPS = ["service", "details", "location", "schedule", "review"] as const;
type StepName = (typeof STEPS)[number];
type StepDirection = "forward" | "back";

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
  const [direction, setDirection] = useState<StepDirection>("forward");
  const [showErrors, setShowErrors] = useState(false);

  const stepName: StepName = STEPS[step];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  // A step can be much taller than the viewport; bring the next one into view
  // from its heading instead of leaving the user at the old step's footer.
  useEffect(() => {
    if (previousStep.current === step) {
      return;
    }
    previousStep.current = step;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    headingRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [step]);
  const descriptionTrimmed = draft.description.trim();

  const addItem = (item: RequestDraftItem) =>
    setDraft((prev) =>
      prev.items.length >= MAX_ITEMS ? prev : { ...prev, items: [...prev.items, item] },
    );
  const removeItem = (key: string) =>
    setDraft((prev) => ({ ...prev, items: prev.items.filter((item) => item.key !== key) }));
  const changeNote = (key: string, note: string) =>
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.key === key ? { ...item, note } : item)),
    }));

  // Which fields each step is responsible for, so "Continue" only gates on what
  // the current step collects. The final submit validates the whole draft.
  const stepErrors = useMemo(() => {
    const errors: Partial<
      Record<"items" | "title" | "description" | "location" | "date" | "time", string>
    > = {};
    if (stepName === "service" && draft.items.length === 0) {
      errors.items = t("seeker:requestForm.errors.items");
    }
    if (stepName === "details") {
      const titleLength = countGraphemes(draft.title.trim());
      if (titleLength === 0) {
        errors.title = t("seeker:requestForm.errors.titleRequired");
      } else if (titleLength < MIN_TITLE_LENGTH) {
        errors.title = t("seeker:requestForm.errors.titleShort", { min: MIN_TITLE_LENGTH });
      } else if (titleLength > MAX_TITLE_LENGTH) {
        errors.title = t("seeker:requestForm.errors.titleLong", { max: MAX_TITLE_LENGTH });
      }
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
    setDirection("forward");
    setStep((value) => Math.min(value + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setShowErrors(false);
    setDirection("back");
    setStep((value) => Math.max(value - 1, 0));
  };

  const goToStep = (target: StepName) => {
    setShowErrors(false);
    setDirection(STEPS.indexOf(target) > step ? "forward" : "back");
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
    <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
      <div className="flex items-center gap-2">
        <LocalizedLink
          aria-label={t("seeker:requestForm.back")}
          className={buttonVariants({ size: "icon-sm", variant: "ghost" })}
          to="/seeker/requests"
        >
          <Icon aria-hidden="true" icon={ArrowLeft01Icon} />
        </LocalizedLink>
        <p className="text-sm font-medium text-muted-foreground">
          {t("seeker:requestForm.stepCounter", { current: step + 1, total: STEPS.length })}
        </p>
      </div>

      <h1 className="text-app-title mt-3 scroll-mt-24" ref={headingRef}>
        {isDirect ? t("seeker:requestForm.directTitle") : t("seeker:requestForm.openTitle")}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {isDirect && provider
          ? t("seeker:requestForm.directSubtitle", { provider: provider.name })
          : t("seeker:requestForm.openSubtitle")}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <div className="min-w-0">
          <StepIndicator current={step} onSelect={(index) => goToStep(STEPS[index])} />

          <Card className="mt-5 gap-5 p-5 sm:p-6">
            <div className="wizard-step" data-direction={direction} key={stepName}>
              {stepName === "service" ? (
                <ServiceSelector
                  catalog={isDirect ? undefined : catalog}
                  error={showErrors ? stepErrors.items : undefined}
                  initialCategory={initialCategory}
                  items={draft.items}
                  locale={locale}
                  mode={isDirect ? "direct" : "open"}
                  offerings={provider?.offerings ?? []}
                  onAdd={addItem}
                  onNoteChange={changeNote}
                  onRemove={removeItem}
                  providerName={provider?.name ?? null}
                  showErrors={showErrors}
                />
              ) : null}

              {stepName === "details" ? (
                <DetailsStep
                  attachments={draft.attachments}
                  description={draft.description}
                  descriptionError={showErrors ? stepErrors.description : undefined}
                  onAddFiles={(files) => void addAttachments(files)}
                  onDescriptionChange={(value) => update({ description: value })}
                  onRemoveAttachment={removeAttachment}
                  onTitleChange={(value) => update({ title: value })}
                  title={draft.title}
                  titleError={showErrors ? stepErrors.title : undefined}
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
                  onEditTitle={() => goToStep("details")}
                  providerName={provider?.name ?? null}
                />
              ) : null}
            </div>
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

          <div className="sticky bottom-0 z-10 -mx-5 mt-5 flex items-center justify-between gap-3 border-t border-border bg-background/90 px-5 py-3 backdrop-blur-sm sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
            {step > 0 ? (
              <Button onClick={goBack} type="button" variant="ghost">
                {t("seeker:requestForm.back")}
              </Button>
            ) : (
              <span />
            )}

            {stepName === "review" ? (
              <Button isLoading={createRequest.isPending} onClick={submit} type="button">
                {t("seeker:requestForm.submit")}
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

        <RequestSummary draft={draft} locale={locale} providerName={provider?.name ?? null} />
      </div>
    </div>
  );
}

// A live summary of the draft beside the form on large screens, so the chosen
// services and their individual prices stay visible on every step. Small
// screens rely on the selector's own tray and the review step instead.
function RequestSummary({
  draft,
  locale,
  providerName,
}: {
  draft: RequestDraft;
  locale: Locale;
  providerName: string | null;
}) {
  const { t } = useTranslation("seeker");
  const title = draft.title.trim();
  const locationLabel = draft.location.label.trim();
  const scheduleDate = draft.preferredDate
    ? formatDate(locale, new Date(`${draft.preferredDate}T00:00:00`))
    : "";
  const scheduleTime = draft.preferredTime ? formatClockTime(locale, draft.preferredTime) : "";
  const scheduleText =
    draft.scheduleType === "flexible"
      ? t("requestForm.review.flexible")
      : [scheduleDate, scheduleTime].filter(Boolean).join(" · ");

  return (
    <aside aria-labelledby="request-summary-heading" className="hidden lg:block">
      <div className="sticky top-24 rounded-3xl bg-card p-6 ring-1 ring-foreground/10">
        <h2 className="text-card-title" id="request-summary-heading">
          {t("requestForm.summary.title")}
        </h2>
        {title ? <p className="mt-1 text-sm text-muted-foreground">{title}</p> : null}

        {providerName ? (
          <p className="mt-4 text-sm">
            <span className="text-muted-foreground">{t("requestForm.review.provider")}: </span>
            <span className="font-medium">{providerName}</span>
          </p>
        ) : null}

        <div className="mt-5 border-t border-border pt-5">
          <p className="text-sm font-medium text-muted-foreground">
            {draft.items.length > 0
              ? t("requestForm.summary.services", { count: draft.items.length })
              : t("requestForm.review.servicesTitle")}
          </p>
          {draft.items.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">{t("requestForm.summary.empty")}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {draft.items.map((item) => (
                <li className="flex flex-col items-start gap-1 [&>*]:text-start" key={item.key}>
                  <span className="min-w-0 text-sm font-medium">
                    {item.source === "custom"
                      ? item.customLabel
                      : t(`services.items.${item.serviceSlug}` as "services.items.wiring", {
                          defaultValue: item.serviceSlug,
                        })}
                  </span>
                  {item.source === "custom" ? null : (
                    <ServicePrice locale={locale} pricing={item} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {locationLabel || scheduleText ? (
          <dl className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
            {locationLabel ? (
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-muted-foreground">
                  {t("requestForm.review.location")}
                </dt>
                <dd className="min-w-0">{locationLabel}</dd>
              </div>
            ) : null}
            {scheduleText ? (
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-muted-foreground">
                  {t("requestForm.review.schedule")}
                </dt>
                <dd className="min-w-0">{scheduleText}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>
    </aside>
  );
}

function StepIndicator({
  current,
  onSelect,
}: {
  current: number;
  onSelect: (index: number) => void;
}) {
  const { t } = useTranslation("seeker");
  return (
    <ol aria-label={t("requestForm.steps.label")} className="flex items-start gap-1.5">
      {STEPS.map((name, index) => {
        const done = index < current;
        const active = index === current;
        const label = t(`requestForm.steps.${name}`);
        const bar = (
          <span
            aria-hidden="true"
            className={cn(
              "block h-1.5 rounded-full transition-colors",
              active || done ? "bg-brand-primary" : "bg-muted",
            )}
          />
        );
        return (
          <li aria-current={active ? "step" : undefined} className="flex-1" key={name}>
            {done ? (
              // Earlier steps stay reachable; later steps open only through
              // "Continue" so each step's checks still run in order.
              <button
                aria-label={t("requestForm.steps.goTo", { step: label })}
                className="group flex w-full flex-col gap-1.5 rounded-md text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => onSelect(index)}
                type="button"
              >
                {bar}
                <span className="text-xs text-muted-foreground group-hover:text-foreground group-hover:underline">
                  {label}
                </span>
              </button>
            ) : (
              <span className="flex flex-col gap-1.5">
                {bar}
                <span
                  className={cn(
                    "text-xs",
                    active ? "font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  {label}
                </span>
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function DetailsStep({
  title,
  onTitleChange,
  titleError,
  description,
  onDescriptionChange,
  descriptionError,
  attachments,
  onAddFiles,
  onRemoveAttachment,
}: {
  title: string;
  onTitleChange: (value: string) => void;
  titleError: string | undefined;
  description: string;
  onDescriptionChange: (value: string) => void;
  descriptionError: string | undefined;
  attachments: RequestAttachment[];
  onAddFiles: (files: FileList | null) => void;
  onRemoveAttachment: (id: string) => void;
}) {
  const { t } = useTranslation("seeker");
  const titleId = useId();
  const descriptionId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const atLimit = attachments.length >= MAX_ATTACHMENTS;
  const titleLength = countGraphemes(title);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{t("requestForm.details.title")}</h2>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={titleId}>{t("requestForm.details.titleLabel")}</Label>
        <Input
          aria-invalid={titleError ? true : undefined}
          enterKeyHint="next"
          id={titleId}
          onChange={(event) => onTitleChange(event.target.value)}
          placeholder={t("requestForm.details.titlePlaceholder")}
          value={title}
        />
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{t("requestForm.details.titleHelp")}</span>
          {titleLength >= TITLE_COUNTER_THRESHOLD ? (
            <span
              className={cn("tabular-nums", titleLength > MAX_TITLE_LENGTH && "text-destructive")}
            >
              {t("requestForm.details.charCount", { count: titleLength, max: MAX_TITLE_LENGTH })}
            </span>
          ) : null}
        </div>
        {titleError ? <FieldError className="error-reveal">{titleError}</FieldError> : null}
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
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{t("requestForm.details.descriptionScopeHelp")}</span>
          <span className="shrink-0 tabular-nums">
            {t("requestForm.details.charCount", {
              count: description.length,
              max: MAX_DESCRIPTION_LENGTH,
            })}
          </span>
        </div>
        {descriptionError ? (
          <FieldError className="error-reveal">{descriptionError}</FieldError>
        ) : null}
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
        {error ? <FieldError className="error-reveal">{error}</FieldError> : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
  const locale = useLocale();
  const dateId = useId();
  const timeId = useId();
  const today = new Date().toISOString().slice(0, 10);
  const bucket = timeOfDayBucket(draft.preferredTime);
  const timeItems = scheduleTimeOptions.map((slot) => ({
    label: formatClockTime(locale, slot),
    value: slot,
  }));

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
            <DatePicker
              id={dateId}
              invalid={Boolean(dateError)}
              locale={locale}
              min={today}
              onChange={(value) => onChange({ preferredDate: value })}
              placeholder={t("requestForm.schedule.datePlaceholder")}
              value={draft.preferredDate}
            />
            {dateError ? <FieldError className="error-reveal">{dateError}</FieldError> : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={timeId}>{t("requestForm.schedule.timeLabel")}</Label>
            <Select
              items={timeItems}
              onValueChange={(value) => onChange({ preferredTime: value ?? "" })}
              value={draft.preferredTime}
            >
              <SelectTrigger
                aria-invalid={timeError ? true : undefined}
                className="w-full"
                id={timeId}
              >
                <SelectValue placeholder={t("requestForm.schedule.timePlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {timeItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {bucket ? (
              <p className="text-xs text-muted-foreground">
                {t("requestForm.schedule.timeBucketHint", {
                  bucket: t(`requestForm.schedule.time.${bucket}`),
                })}
              </p>
            ) : null}
            {timeError ? <FieldError className="error-reveal">{timeError}</FieldError> : null}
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
  onEditTitle,
}: {
  draft: RequestDraft;
  providerName: string | null;
  isOpen: boolean;
  area: string | null;
  locale: Locale;
  onEditServices: () => void;
  onEditTitle: () => void;
}) {
  const { t } = useTranslation("seeker");
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const description = draft.description.trim();
  const descriptionLong = description.length > 220;

  const scheduleDate = draft.preferredDate
    ? formatDate(locale, new Date(`${draft.preferredDate}T00:00:00`))
    : "";
  const scheduleTime = draft.preferredTime ? formatClockTime(locale, draft.preferredTime) : "";
  const scheduleText =
    draft.scheduleType === "flexible"
      ? t("requestForm.review.flexible")
      : [scheduleDate, scheduleTime].filter(Boolean).join(" · ");

  const locationParts = [
    draft.location.houseNumber.trim(),
    draft.location.roadNumber.trim(),
    draft.location.landmark.trim(),
  ].filter(Boolean);

  const itemName = (item: RequestDraftItem): string =>
    item.source === "custom"
      ? (item.customLabel ?? "")
      : t(`services.items.${item.serviceSlug}` as "services.items.wiring", {
          defaultValue: item.serviceSlug,
        });

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">{t("requestForm.review.title")}</h2>
          <p className="mt-1 text-xl font-semibold tracking-tight">{draft.title.trim()}</p>
        </div>
        <Button
          className="h-auto shrink-0 px-0 text-brand-primary"
          onClick={onEditTitle}
          size="sm"
          type="button"
          variant="link"
        >
          {t("requestForm.review.editTitle")}
        </Button>
      </div>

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
              key={item.key}
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                  {itemName(item)}
                  {item.source === "custom" ? (
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {t("requestForm.service.customBadge")}
                    </span>
                  ) : null}
                </p>
                {item.note.trim() ? (
                  <p className="mt-0.5 whitespace-pre-line text-sm text-muted-foreground">
                    {item.note.trim()}
                  </p>
                ) : null}
              </div>
              {item.source === "custom" ? null : <ServicePrice locale={locale} pricing={item} />}
            </li>
          ))}
        </ul>
        <PricingSummary draft={draft} locale={locale} />
      </div>

      {isOpen ? (
        <OpenRequestMatches
          area={area}
          serviceSlugs={draft.items
            .filter((item) => item.source !== "custom")
            .map((item) => item.serviceSlug)}
        />
      ) : null}

      <dl className="divide-y divide-border text-sm">
        {providerName ? (
          <ReviewRow label={t("requestForm.review.provider")} value={providerName} />
        ) : null}
        <div className="flex flex-col gap-0.5 py-3 first:pt-0 sm:flex-row sm:gap-4">
          <dt className="shrink-0 font-medium text-muted-foreground sm:w-32">
            {t("requestForm.review.description")}
          </dt>
          <dd className="min-w-0">
            <p
              className={cn(
                "whitespace-pre-wrap",
                !descriptionExpanded && descriptionLong && "line-clamp-4",
              )}
            >
              {description}
            </p>
            {descriptionLong ? (
              <Button
                className="mt-1 h-auto px-0 text-brand-primary"
                onClick={() => setDescriptionExpanded((value) => !value)}
                size="sm"
                type="button"
                variant="link"
              >
                {descriptionExpanded
                  ? t("requestForm.review.showLess")
                  : t("requestForm.review.showMore")}
              </Button>
            ) : null}
          </dd>
        </div>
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
// minimum, quote-required and not-yet-priced (open/custom) services are counted,
// and a note explains that starting prices and quotes are confirmed by the
// provider.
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
