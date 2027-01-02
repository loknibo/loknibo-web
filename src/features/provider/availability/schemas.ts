import type { AvailabilityException, AvailabilityInput, TimeRange, WeeklyDay } from "./types";

// 24-hour "HH:mm".
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidTime(value: string): boolean {
  return timePattern.test(value);
}

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

export type SlotsIssue = "invalidRange" | "overlap";

// Validates a single day's (or exception's) slots: every range must be
// well-formed with start before end, and ranges must not overlap. Returns the
// first problem found, or null when the slots are valid. Empty is valid here —
// callers decide whether emptiness is allowed (an enabled day or a custom
// exception needs at least one slot).
export function slotsIssue(slots: TimeRange[]): SlotsIssue | null {
  for (const slot of slots) {
    if (!isValidTime(slot.start) || !isValidTime(slot.end)) {
      return "invalidRange";
    }
    if (toMinutes(slot.start) >= toMinutes(slot.end)) {
      return "invalidRange";
    }
  }

  const sorted = [...slots].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
  for (let index = 1; index < sorted.length; index += 1) {
    if (toMinutes(sorted[index].start) < toMinutes(sorted[index - 1].end)) {
      return "overlap";
    }
  }

  return null;
}

// A day is invalid only when it is enabled: an enabled day needs at least one
// valid, non-overlapping slot. A disabled day is always fine whatever it holds.
export function weeklyDayIssue(day: WeeklyDay): SlotsIssue | "empty" | null {
  if (!day.enabled) {
    return null;
  }
  if (day.slots.length === 0) {
    return "empty";
  }
  return slotsIssue(day.slots);
}

// A custom exception needs valid non-overlapping slots; an "unavailable"
// exception ignores slots entirely.
export function exceptionIssue(exception: AvailabilityException): SlotsIssue | "empty" | null {
  if (exception.type === "unavailable") {
    return null;
  }
  if (exception.slots.length === 0) {
    return "empty";
  }
  return slotsIssue(exception.slots);
}

// Whole-input validity, used by the service as a defensive gate before persisting.
export function isAvailabilityValid(input: AvailabilityInput): boolean {
  if (input.weekly.some((day) => weeklyDayIssue(day) !== null)) {
    return false;
  }
  return input.exceptions.every((exception) => exceptionIssue(exception) === null);
}
