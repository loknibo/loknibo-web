import { useEffect, useId, useRef, useState } from "react";

import { ArrowLeft01Icon, ArrowRight01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Locale } from "@/i18n/locales";
import { formatDate, formatNumber } from "@/utils/locale-formatters";

type DatePickerProps = {
  // Selected date as an ISO day string ("YYYY-MM-DD"), or "" when unset.
  value: string;
  onChange: (value: string) => void;
  locale: Locale;
  // Earliest selectable day (inclusive), ISO day string. Earlier days are disabled.
  min?: string;
  placeholder: string;
  id?: string;
  invalid?: boolean;
};

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseISODate(value: string): Date | null {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) {
    return null;
  }
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

function addMonths(date: Date, amount: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  target.setDate(Math.min(date.getDate(), daysInMonth(target.getFullYear(), target.getMonth())));
  return target;
}

function sameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function sameDay(a: Date, b: Date): boolean {
  return sameMonth(a, b) && a.getDate() === b.getDate();
}

// A fixed Sunday, used only to derive localized weekday headers.
const WEEKDAY_REFERENCE = new Date(2023, 0, 1);

export function DatePicker({
  value,
  onChange,
  locale,
  min,
  placeholder,
  id,
  invalid,
}: DatePickerProps) {
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const selected = parseISODate(value);
  const minDate = min ? parseISODate(min) : null;

  const select = (date: Date) => {
    onChange(toISODate(date));
    setOpen(false);
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        aria-invalid={invalid ? true : undefined}
        className={cn(
          "flex h-9 w-full items-center gap-2 rounded-2xl border border-input bg-input/30 px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 data-[popup-open]:border-ring dark:hover:bg-input/50",
        )}
        id={id}
      >
        <Icon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
          icon={Calendar03Icon}
        />
        <span
          className={cn("min-w-0 flex-1 truncate text-left", !selected && "text-muted-foreground")}
        >
          {selected ? formatDate(locale, selected) : placeholder}
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-[19rem] p-3" sideOffset={6}>
        <Calendar
          locale={locale}
          minDate={minDate}
          onSelect={select}
          previousLabel={t("calendar.previousMonth")}
          nextLabel={t("calendar.nextMonth")}
          selected={selected}
        />
      </PopoverContent>
    </Popover>
  );
}

function Calendar({
  selected,
  minDate,
  onSelect,
  locale,
  previousLabel,
  nextLabel,
}: {
  selected: Date | null;
  minDate: Date | null;
  onSelect: (date: Date) => void;
  locale: Locale;
  previousLabel: string;
  nextLabel: string;
}) {
  const labelId = useId();
  const gridRef = useRef<HTMLTableElement>(null);
  const today = new Date();
  const initialFocus = selected ?? (minDate && today < minDate ? minDate : today);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(initialFocus));
  const [focused, setFocused] = useState(initialFocus);
  const [pendingFocus, setPendingFocus] = useState(false);

  useEffect(() => {
    if (!pendingFocus) {
      return;
    }
    const button = gridRef.current?.querySelector<HTMLButtonElement>(
      `[data-date="${toISODate(focused)}"]`,
    );
    button?.focus();
    setPendingFocus(false);
  }, [pendingFocus, focused]);

  const isDisabled = (date: Date) => Boolean(minDate && toISODate(date) < toISODate(minDate));
  const canGoPrevious = !minDate || startOfMonth(viewMonth) > startOfMonth(minDate);

  const moveFocus = (next: Date) => {
    const clamped = minDate && toISODate(next) < toISODate(minDate) ? minDate : next;
    setFocused(clamped);
    if (!sameMonth(clamped, viewMonth)) {
      setViewMonth(startOfMonth(clamped));
    }
    setPendingFocus(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, day: Date) => {
    switch (event.key) {
      case "ArrowLeft":
        moveFocus(addDays(day, -1));
        break;
      case "ArrowRight":
        moveFocus(addDays(day, 1));
        break;
      case "ArrowUp":
        moveFocus(addDays(day, -7));
        break;
      case "ArrowDown":
        moveFocus(addDays(day, 7));
        break;
      case "Home":
        moveFocus(addDays(day, -day.getDay()));
        break;
      case "End":
        moveFocus(addDays(day, 6 - day.getDay()));
        break;
      case "PageUp":
        moveFocus(addMonths(day, -1));
        break;
      case "PageDown":
        moveFocus(addMonths(day, 1));
        break;
      case "Enter":
      case " ":
        if (!isDisabled(day)) {
          onSelect(day);
        }
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const weekdays = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(WEEKDAY_REFERENCE, index);
    return {
      short: formatDate(locale, day, { weekday: "short" }),
      long: formatDate(locale, day, { weekday: "long" }),
    };
  });

  const firstWeekday = startOfMonth(viewMonth).getDay();
  const total = daysInMonth(viewMonth.getFullYear(), viewMonth.getMonth());
  const cells: Array<Date | null> = [];
  for (let blank = 0; blank < firstWeekday; blank += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= total; day += 1) {
    cells.push(new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  const weeks: Array<Array<Date | null>> = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <button
          aria-label={previousLabel}
          className="grid size-8 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          disabled={!canGoPrevious}
          onClick={() => setViewMonth((current) => addMonths(current, -1))}
          type="button"
        >
          <Icon aria-hidden="true" className="size-4 rtl:-scale-x-100" icon={ArrowLeft01Icon} />
        </button>
        <span className="text-sm font-medium" id={labelId}>
          {formatDate(locale, viewMonth, { month: "long", year: "numeric" })}
        </span>
        <button
          aria-label={nextLabel}
          className="grid size-8 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setViewMonth((current) => addMonths(current, 1))}
          type="button"
        >
          <Icon aria-hidden="true" className="size-4 rtl:-scale-x-100" icon={ArrowRight01Icon} />
        </button>
      </div>

      <table aria-labelledby={labelId} className="w-full border-collapse" ref={gridRef}>
        <thead>
          <tr>
            {weekdays.map((weekday) => (
              <th className="pb-1 font-normal" key={weekday.long} scope="col">
                <abbr
                  aria-label={weekday.long}
                  className="text-xs font-medium text-muted-foreground no-underline"
                  title={weekday.long}
                >
                  {weekday.short}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={toISODate(week.find((day) => day) ?? viewMonth)}>
              {week.map((day, dayIndex) => {
                if (!day) {
                  // biome-ignore lint/suspicious/noArrayIndexKey: blank padding cells have no stable id and never reorder within a fixed week.
                  return <td key={`blank-${dayIndex}`} />;
                }
                const isSelected = Boolean(selected && sameDay(day, selected));
                const isToday = sameDay(day, today);
                const disabled = isDisabled(day);
                return (
                  <td className="p-0.5 text-center" key={toISODate(day)}>
                    <button
                      aria-label={formatDate(locale, day, {
                        day: "numeric",
                        month: "long",
                        weekday: "long",
                        year: "numeric",
                      })}
                      aria-pressed={isSelected}
                      className={cn(
                        "grid size-9 place-items-center rounded-lg text-sm tabular-nums outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:text-muted-foreground/40",
                        isSelected &&
                          "bg-brand-primary text-primary-foreground hover:bg-brand-primary",
                        !isSelected && isToday && "ring-1 ring-border",
                      )}
                      data-date={toISODate(day)}
                      disabled={disabled}
                      onClick={() => onSelect(day)}
                      onKeyDown={(event) => handleKeyDown(event, day)}
                      tabIndex={sameDay(day, focused) ? 0 : -1}
                      type="button"
                    >
                      {formatNumber(locale, day.getDate())}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
