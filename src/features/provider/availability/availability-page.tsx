import { useMemo, useState } from "react";

import { AddCircleIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { DatePicker } from "@/components/common/date-picker";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { toastManager } from "@/components/ui/toast";
import { useLocale } from "@/i18n/use-locale";
import { cn } from "@/lib/utils";
import { formatClockTime, formatDate } from "@/utils/locale-formatters";

import { ProviderPage, ProviderPageHeader } from "../components/provider-page";

import { exceptionIssue, slotsIssue, weeklyDayIssue } from "./schemas";
import type {
  AvailabilityException,
  AvailabilityExceptionType,
  DayOfWeek,
  ProviderAvailability,
  TimeRange,
  WeeklyAvailability,
} from "./types";
import { WEEK_DISPLAY_ORDER } from "./types";
import { useAvailabilityQuery, useUpdateAvailability } from "./use-availability";

const DEFAULT_SLOT: TimeRange = { start: "09:00", end: "17:00" };

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function AvailabilityPage() {
  const { t } = useTranslation("provider");
  const { data, isLoading } = useAvailabilityQuery();

  if (isLoading || !data) {
    return (
      <ProviderPage>
        <Skeleton className="h-9 w-48 rounded-lg" />
        <div className="mt-8 space-y-4" aria-busy="true" role="status">
          <span className="sr-only">{t("meta.availability.title")}</span>
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </ProviderPage>
    );
  }

  // Re-seed the editor whenever a save produces a new snapshot.
  return <AvailabilityEditor initial={data} key={data.updatedAt} />;
}

function AvailabilityEditor({ initial }: { initial: ProviderAvailability }) {
  const { t } = useTranslation("provider");
  const update = useUpdateAvailability();

  const [weekly, setWeekly] = useState<WeeklyAvailability>(initial.weekly);
  const [exceptions, setExceptions] = useState<AvailabilityException[]>(initial.exceptions);
  const [showErrors, setShowErrors] = useState(false);

  const invalid = useMemo(
    () =>
      weekly.some((day) => weeklyDayIssue(day) !== null) ||
      exceptions.some((exception) => exceptionIssue(exception) !== null),
    [weekly, exceptions],
  );

  const setDay = (day: DayOfWeek, next: Partial<WeeklyAvailability[number]>) => {
    setWeekly((current) =>
      current.map((entry) => (entry.day === day ? { ...entry, ...next } : entry)),
    );
  };

  const toggleDay = (day: DayOfWeek, enabled: boolean) => {
    const entry = weekly[day];
    setDay(day, {
      enabled,
      slots: enabled && entry.slots.length === 0 ? [{ ...DEFAULT_SLOT }] : entry.slots,
    });
  };

  const save = () => {
    if (invalid) {
      setShowErrors(true);
      toastManager.add({ title: t("availability.errors.fix"), type: "error" });
      return;
    }
    update.mutate(
      { weekly, exceptions },
      {
        onSuccess: () => toastManager.add({ title: t("availability.saved"), type: "success" }),
        onError: () => toastManager.add({ title: t("availability.saveError"), type: "error" }),
      },
    );
  };

  return (
    <ProviderPage>
      <ProviderPageHeader
        actions={
          <Button isLoading={update.isPending} onClick={save}>
            {t("availability.save")}
          </Button>
        }
        description={t("availability.subtitle")}
        title={t("availability.title")}
      />

      <div className="mt-8 flex flex-col gap-6">
        <WeeklySection
          onToggleDay={toggleDay}
          setDay={setDay}
          showErrors={showErrors}
          weekly={weekly}
        />
        <ExceptionsSection
          exceptions={exceptions}
          setExceptions={setExceptions}
          showErrors={showErrors}
        />
        <PreviewSection exceptions={exceptions} weekly={weekly} />
        <p className="text-xs text-muted-foreground">{t("availability.note")}</p>
      </div>
    </ProviderPage>
  );
}

function WeeklySection({
  weekly,
  setDay,
  onToggleDay,
  showErrors,
}: {
  weekly: WeeklyAvailability;
  setDay: (day: DayOfWeek, next: Partial<WeeklyAvailability[number]>) => void;
  onToggleDay: (day: DayOfWeek, enabled: boolean) => void;
  showErrors: boolean;
}) {
  const { t } = useTranslation("provider");

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-app-section">{t("availability.weekly.title")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("availability.weekly.description")}</p>

      <ul className="mt-4 divide-y divide-border">
        {WEEK_DISPLAY_ORDER.map((dayIndex) => {
          const day = weekly[dayIndex];
          const issue = weeklyDayIssue(day);
          const dayName = t(`availability.days.${dayIndex}`);
          return (
            <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start" key={dayIndex}>
              <div className="flex w-40 shrink-0 items-center gap-3">
                <Switch
                  aria-labelledby={`availability-day-${dayIndex}`}
                  checked={day.enabled}
                  onCheckedChange={(checked) => onToggleDay(dayIndex, checked)}
                />
                <span className="font-medium" id={`availability-day-${dayIndex}`}>
                  {dayName}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                {day.enabled ? (
                  <div className="flex flex-col gap-2">
                    {day.slots.map((slot, slotIndex) => (
                      <SlotRow
                        // biome-ignore lint/suspicious/noArrayIndexKey: slots have no id; order is stable within a day.
                        key={slotIndex}
                        onChange={(next) =>
                          setDay(dayIndex, {
                            slots: day.slots.map((item, index) =>
                              index === slotIndex ? next : item,
                            ),
                          })
                        }
                        onRemove={() =>
                          setDay(dayIndex, {
                            slots: day.slots.filter((_, index) => index !== slotIndex),
                          })
                        }
                        slot={slot}
                      />
                    ))}
                    <Button
                      className="self-start"
                      onClick={() =>
                        setDay(dayIndex, { slots: [...day.slots, { ...DEFAULT_SLOT }] })
                      }
                      size="sm"
                      type="button"
                      variant="ghost"
                    >
                      <Icon aria-hidden="true" icon={AddCircleIcon} />
                      {t("availability.weekly.addSlot")}
                    </Button>
                    {showErrors && issue ? (
                      <p className="text-sm text-destructive">
                        {t(`availability.errors.${issue}`)}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="py-2 text-sm text-muted-foreground">
                    {t("availability.weekly.unavailable")}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SlotRow({
  slot,
  onChange,
  onRemove,
}: {
  slot: TimeRange;
  onChange: (next: TimeRange) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation("provider");
  const live = slotsIssue([slot]);

  return (
    <div className="flex items-center gap-2">
      <TimeInput
        aria-label={t("availability.weekly.from")}
        invalid={live !== null}
        onChange={(value) => onChange({ ...slot, start: value })}
        value={slot.start}
      />
      <span className="text-sm text-muted-foreground">–</span>
      <TimeInput
        aria-label={t("availability.weekly.to")}
        invalid={live !== null}
        onChange={(value) => onChange({ ...slot, end: value })}
        value={slot.end}
      />
      <Button
        aria-label={t("availability.weekly.removeSlot")}
        onClick={onRemove}
        size="icon-sm"
        type="button"
        variant="ghost"
      >
        <Icon aria-hidden="true" icon={Cancel01Icon} />
      </Button>
    </div>
  );
}

function TimeInput({
  value,
  onChange,
  invalid,
  ...props
}: {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
} & Omit<React.ComponentProps<typeof Input>, "onChange" | "value">) {
  return (
    <Input
      aria-invalid={invalid || undefined}
      className="w-32 bg-card px-3"
      onChange={(event) => onChange(event.target.value)}
      type="time"
      value={value}
      {...props}
    />
  );
}

function ExceptionsSection({
  exceptions,
  setExceptions,
  showErrors,
}: {
  exceptions: AvailabilityException[];
  setExceptions: React.Dispatch<React.SetStateAction<AvailabilityException[]>>;
  showErrors: boolean;
}) {
  const { t } = useTranslation("provider");
  const locale = useLocale();
  const today = toISODate(new Date());

  const addException = () => {
    setExceptions((current) => [
      ...current,
      { id: "", date: "", type: "unavailable", slots: [], note: null },
    ]);
  };

  const patch = (index: number, next: Partial<AvailabilityException>) => {
    setExceptions((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...next } : item)),
    );
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-app-section">{t("availability.exceptions.title")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("availability.exceptions.description")}
          </p>
        </div>
        <Button onClick={addException} size="sm" type="button" variant="outline">
          <Icon aria-hidden="true" icon={AddCircleIcon} />
          {t("availability.exceptions.add")}
        </Button>
      </div>

      {exceptions.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("availability.exceptions.empty")}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-4">
          {exceptions.map((exception, index) => {
            const issue = exceptionIssue(exception);
            return (
              <li className="rounded-xl border border-border p-4" key={exception.id || index}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <Field className="sm:w-56">
                    <FieldLabel>{t("availability.exceptions.dateLabel")}</FieldLabel>
                    <DatePicker
                      locale={locale}
                      min={today}
                      onChange={(value) => patch(index, { date: value })}
                      placeholder={t("availability.exceptions.datePlaceholder")}
                      value={exception.date}
                    />
                  </Field>
                  <Field className="sm:w-56">
                    <FieldLabel>{t("availability.exceptions.typeLabel")}</FieldLabel>
                    <Select
                      onValueChange={(value) => {
                        const next = (value as AvailabilityExceptionType | null) ?? "unavailable";
                        patch(index, {
                          type: next,
                          slots:
                            next === "custom" && exception.slots.length === 0
                              ? [{ ...DEFAULT_SLOT }]
                              : exception.slots,
                        });
                      }}
                      value={exception.type}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="unavailable">
                            {t("availability.exceptions.typeUnavailable")}
                          </SelectItem>
                          <SelectItem value="custom">
                            {t("availability.exceptions.typeCustom")}
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Button
                    aria-label={t("availability.exceptions.remove")}
                    className="shrink-0"
                    onClick={() =>
                      setExceptions((current) => current.filter((_, i) => i !== index))
                    }
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <Icon aria-hidden="true" icon={Cancel01Icon} />
                  </Button>
                </div>

                {exception.type === "custom" ? (
                  <div className="mt-3 flex flex-col gap-2">
                    {exception.slots.map((slot, slotIndex) => (
                      <SlotRow
                        // biome-ignore lint/suspicious/noArrayIndexKey: slots have no id; order is stable.
                        key={slotIndex}
                        onChange={(next) =>
                          patch(index, {
                            slots: exception.slots.map((item, i) =>
                              i === slotIndex ? next : item,
                            ),
                          })
                        }
                        onRemove={() =>
                          patch(index, {
                            slots: exception.slots.filter((_, i) => i !== slotIndex),
                          })
                        }
                        slot={slot}
                      />
                    ))}
                    <Button
                      className="self-start"
                      onClick={() =>
                        patch(index, { slots: [...exception.slots, { ...DEFAULT_SLOT }] })
                      }
                      size="sm"
                      type="button"
                      variant="ghost"
                    >
                      <Icon aria-hidden="true" icon={AddCircleIcon} />
                      {t("availability.weekly.addSlot")}
                    </Button>
                  </div>
                ) : null}

                <Input
                  className="mt-3 bg-card px-4"
                  onChange={(event) =>
                    patch(index, { note: event.target.value ? event.target.value : null })
                  }
                  placeholder={t("availability.exceptions.notePlaceholder")}
                  value={exception.note ?? ""}
                />

                {showErrors && issue ? (
                  <p className="mt-2 text-sm text-destructive">
                    {t(`availability.errors.${issue === "empty" ? "exceptionEmpty" : issue}`)}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function PreviewSection({
  weekly,
  exceptions,
}: {
  weekly: WeeklyAvailability;
  exceptions: AvailabilityException[];
}) {
  const { t } = useTranslation("provider");
  const locale = useLocale();

  const days = useMemo(() => {
    const byDate = new Map(exceptions.map((exception) => [exception.date, exception]));
    const base = new Date();
    base.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, offset) => {
      const date = new Date(base);
      date.setDate(base.getDate() + offset);
      const iso = toISODate(date);
      const exception = byDate.get(iso);
      const dayOfWeek = date.getDay() as DayOfWeek;

      let slots: TimeRange[] = [];
      if (exception) {
        slots = exception.type === "unavailable" ? [] : exception.slots;
      } else if (weekly[dayOfWeek]?.enabled) {
        slots = weekly[dayOfWeek].slots;
      }

      return { iso, date, dayOfWeek, slots, isToday: offset === 0 };
    });
  }, [weekly, exceptions]);

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-app-section">{t("availability.preview.title")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("availability.preview.description")}</p>

      <ul className="mt-4 divide-y divide-border">
        {days.map((day) => (
          <li className="flex items-baseline justify-between gap-4 py-2.5" key={day.iso}>
            <div className="flex items-baseline gap-2">
              <span className="w-10 text-sm font-medium">
                {t(`availability.daysShort.${day.dayOfWeek}`)}
              </span>
              <span className="text-sm text-muted-foreground">
                {formatDate(locale, day.date, { day: "numeric", month: "short" })}
              </span>
              {day.isToday ? (
                <span className="rounded-full bg-brand-soft/60 px-2 py-0.5 text-xs font-medium text-brand-primary">
                  {t("availability.preview.today")}
                </span>
              ) : null}
            </div>
            <span
              className={cn(
                "text-sm",
                day.slots.length > 0 ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {day.slots.length > 0
                ? day.slots
                    .map(
                      (slot) =>
                        `${formatClockTime(locale, slot.start)}–${formatClockTime(locale, slot.end)}`,
                    )
                    .join(", ")
                : t("availability.preview.closed")}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
