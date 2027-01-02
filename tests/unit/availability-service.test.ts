import { describe, expect, it } from "vitest";

import {
  createMockAvailabilityService,
  createUnavailableAvailabilityService,
} from "@/features/provider/availability/mock-availability-service";
import {
  exceptionIssue,
  isAvailabilityValid,
  slotsIssue,
  weeklyDayIssue,
} from "@/features/provider/availability/schemas";
import type { AvailabilityInput } from "@/features/provider/availability/types";
import { emptyWeeklyAvailability } from "@/features/provider/availability/types";

function createStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => Array.from(map.keys())[index] ?? null,
    removeItem: (key) => map.delete(key),
    setItem: (key, value) => map.set(key, value),
  } satisfies Storage;
}

function weeklyWith(day: number, slots: { start: string; end: string }[]): AvailabilityInput {
  const weekly = emptyWeeklyAvailability();
  weekly[day] = { day: day as 0, enabled: true, slots };
  return { weekly, exceptions: [] };
}

describe("availability slot validation", () => {
  it("accepts valid non-overlapping slots", () => {
    expect(
      slotsIssue([
        { start: "09:00", end: "12:00" },
        { start: "13:00", end: "17:00" },
      ]),
    ).toBeNull();
  });

  it("flags a range whose start is not before its end", () => {
    expect(slotsIssue([{ start: "12:00", end: "12:00" }])).toBe("invalidRange");
    expect(slotsIssue([{ start: "18:00", end: "09:00" }])).toBe("invalidRange");
  });

  it("flags a malformed time", () => {
    expect(slotsIssue([{ start: "9:00", end: "25:00" }])).toBe("invalidRange");
  });

  it("flags overlapping slots regardless of order", () => {
    expect(
      slotsIssue([
        { start: "13:00", end: "17:00" },
        { start: "11:00", end: "14:00" },
      ]),
    ).toBe("overlap");
  });

  it("treats a disabled day as valid but an enabled empty day as incomplete", () => {
    expect(weeklyDayIssue({ day: 1, enabled: false, slots: [] })).toBeNull();
    expect(weeklyDayIssue({ day: 1, enabled: true, slots: [] })).toBe("empty");
    expect(
      weeklyDayIssue({ day: 1, enabled: true, slots: [{ start: "09:00", end: "17:00" }] }),
    ).toBeNull();
  });

  it("ignores slots for an unavailable exception but requires them for a custom one", () => {
    expect(
      exceptionIssue({ id: "a", date: "2027-02-01", type: "unavailable", slots: [], note: null }),
    ).toBeNull();
    expect(
      exceptionIssue({ id: "b", date: "2027-02-01", type: "custom", slots: [], note: null }),
    ).toBe("empty");
  });
});

describe("mock availability service", () => {
  it("returns an empty, all-days-off schedule before anything is saved", async () => {
    const service = createMockAvailabilityService({ delay: 0, storage: createStorage() });
    const availability = await service.getAvailability();

    expect(availability.weekly).toHaveLength(7);
    expect(availability.weekly.every((day) => !day.enabled)).toBe(true);
    expect(availability.exceptions).toEqual([]);
  });

  it("persists a saved schedule across instances", async () => {
    const storage = createStorage();
    const service = createMockAvailabilityService({ delay: 0, storage });
    await service.updateAvailability(weeklyWith(1, [{ start: "09:00", end: "17:00" }]));

    const reopened = createMockAvailabilityService({ delay: 0, storage });
    const availability = await reopened.getAvailability();
    expect(availability.weekly[1]?.enabled).toBe(true);
    expect(availability.weekly[1]?.slots).toEqual([{ start: "09:00", end: "17:00" }]);
  });

  it("rejects an overlapping schedule", async () => {
    const service = createMockAvailabilityService({ delay: 0, storage: createStorage() });
    await expect(
      service.updateAvailability(
        weeklyWith(2, [
          { start: "09:00", end: "13:00" },
          { start: "12:00", end: "18:00" },
        ]),
      ),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
  });

  it("assigns ids, clears slots for unavailable exceptions, and sorts by date", async () => {
    const service = createMockAvailabilityService({ delay: 0, storage: createStorage() });
    const result = await service.updateAvailability({
      weekly: emptyWeeklyAvailability(),
      exceptions: [
        {
          id: "",
          date: "2027-03-10",
          type: "unavailable",
          slots: [{ start: "09:00", end: "10:00" }],
          note: "  Eid  ",
        },
        {
          id: "",
          date: "2027-03-01",
          type: "custom",
          slots: [{ start: "10:00", end: "14:00" }],
          note: null,
        },
      ],
    });

    expect(result.exceptions.map((exception) => exception.date)).toEqual([
      "2027-03-01",
      "2027-03-10",
    ]);
    const unavailable = result.exceptions.find((exception) => exception.type === "unavailable");
    expect(unavailable?.slots).toEqual([]);
    expect(unavailable?.note).toBe("Eid");
    expect(result.exceptions.every((exception) => exception.id.length > 0)).toBe(true);
  });

  it("stays unavailable in the production build", async () => {
    const service = createUnavailableAvailabilityService();
    const availability = await service.getAvailability();
    expect(availability.weekly).toHaveLength(7);
    await expect(
      service.updateAvailability({ weekly: emptyWeeklyAvailability(), exceptions: [] }),
    ).rejects.toMatchObject({ code: "AVAILABILITY_UNAVAILABLE" });
  });

  it("confirms whole-input validity", () => {
    expect(isAvailabilityValid(weeklyWith(3, [{ start: "08:00", end: "12:00" }]))).toBe(true);
    expect(isAvailabilityValid(weeklyWith(3, [{ start: "08:00", end: "08:00" }]))).toBe(false);
  });
});
