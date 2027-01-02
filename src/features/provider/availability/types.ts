// Provider availability. Like the rest of the provider workspace this lives
// behind an unimplemented backend boundary (see `mock-availability-service`):
// these are client-side shapes, and the schedule is the provider's own authored
// data. The real system enforces booking against it server-side; that, and the
// account timezone (assumed a single Bangladesh timezone here), are documented
// gaps.

// A contiguous available window within a day, as 24-hour "HH:mm" wall-clock
// strings. Displayed through `formatClockTime` so the locale's numerals and
// 12/24-hour convention apply.
export type TimeRange = {
  start: string;
  end: string;
};

// 0 = Sunday … 6 = Saturday, matching `Date.getDay()`.
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type WeeklyDay = {
  day: DayOfWeek;
  enabled: boolean;
  slots: TimeRange[];
};

// Exactly seven entries, indexed by `DayOfWeek`.
export type WeeklyAvailability = WeeklyDay[];

// A date-specific override of the weekly pattern. "unavailable" blocks the whole
// day; "custom" replaces that day's hours with `slots`.
export type AvailabilityExceptionType = "unavailable" | "custom";

export type AvailabilityException = {
  id: string;
  // ISO day string "YYYY-MM-DD".
  date: string;
  type: AvailabilityExceptionType;
  slots: TimeRange[];
  note: string | null;
};

export type ProviderAvailability = {
  weekly: WeeklyAvailability;
  exceptions: AvailabilityException[];
  // ISO-8601 timestamp.
  updatedAt: string;
};

// What the client authors. The service owns `updatedAt`.
export type AvailabilityInput = {
  weekly: WeeklyAvailability;
  exceptions: AvailabilityException[];
};

export type AvailabilityServiceErrorCode = "INVALID_INPUT" | "AVAILABILITY_UNAVAILABLE";

export class AvailabilityServiceError extends Error {
  readonly code: AvailabilityServiceErrorCode;

  constructor(code: AvailabilityServiceErrorCode, message: string) {
    super(message);
    this.name = "AvailabilityServiceError";
    this.code = code;
  }
}

export type AvailabilityService = {
  getAvailability(signal?: AbortSignal): Promise<ProviderAvailability>;
  updateAvailability(input: AvailabilityInput): Promise<ProviderAvailability>;
};

// Display order: Bangladesh work weeks commonly start on Saturday, so the editor
// lists Saturday first through Friday. The stored array stays keyed by
// `DayOfWeek` (Sunday=0) regardless of this presentation order.
export const WEEK_DISPLAY_ORDER: readonly DayOfWeek[] = [6, 0, 1, 2, 3, 4, 5];

// A fresh schedule: every day off until the provider sets their hours. Nothing
// is fabricated.
export function emptyWeeklyAvailability(): WeeklyAvailability {
  return Array.from({ length: 7 }, (_, index) => ({
    day: index as DayOfWeek,
    enabled: false,
    slots: [],
  }));
}

export function emptyAvailability(): ProviderAvailability {
  return {
    weekly: emptyWeeklyAvailability(),
    exceptions: [],
    updatedAt: new Date(0).toISOString(),
  };
}
