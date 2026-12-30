import type { Locale } from "@/i18n/locales";

const numberLocale = {
  en: "en",
  bn: "bn-BD",
} as const satisfies Record<Locale, string>;

export function formatDate(
  locale: Locale,
  value: Date | number,
  options?: Intl.DateTimeFormatOptions,
) {
  return new Intl.DateTimeFormat(numberLocale[locale], options ?? { dateStyle: "medium" }).format(
    value,
  );
}

export function formatTime(
  locale: Locale,
  value: Date | number,
  options?: Intl.DateTimeFormatOptions,
) {
  return new Intl.DateTimeFormat(numberLocale[locale], options ?? { timeStyle: "short" }).format(
    value,
  );
}

export function formatNumber(locale: Locale, value: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(numberLocale[locale], options).format(value);
}

export function formatCurrency(
  locale: Locale,
  value: number,
  options: Intl.NumberFormatOptions = {},
) {
  return new Intl.NumberFormat(numberLocale[locale], {
    currency: "BDT",
    style: "currency",
    ...options,
  }).format(value);
}

// Loknibo stores prices as whole BDT taka in integer fields — never floats, so
// no rounding error can creep into a displayed amount. This is the single
// formatter for taka across cards, profiles and requests: the ৳ narrow symbol
// and digit grouping stay consistent, and fractional digits are dropped because
// amounts are always whole taka.
export function formatTaka(locale: Locale, value: number) {
  return formatCurrency(locale, value, {
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  });
}

export function formatPercentage(
  locale: Locale,
  value: number,
  options: Intl.NumberFormatOptions = {},
) {
  return new Intl.NumberFormat(numberLocale[locale], {
    style: "percent",
    ...options,
  }).format(value);
}

export function formatRelativeDate(
  locale: Locale,
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
) {
  return new Intl.RelativeTimeFormat(numberLocale[locale], { numeric: "auto" }).format(value, unit);
}
