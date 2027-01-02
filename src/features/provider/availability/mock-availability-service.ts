import { z } from "zod";

import { getBrowserStorage } from "@/lib/browser-storage";

import { isAvailabilityValid } from "./schemas";
import type { AvailabilityInput, AvailabilityService, ProviderAvailability } from "./types";
import { AvailabilityServiceError, emptyAvailability } from "./types";

// Development-only stand-in for the provider-availability endpoints. The
// schedule is the provider's own data, so it is persisted to local storage under
// a versioned key. Server-side enforcement of bookings against this schedule and
// the account timezone are documented backend gaps; the real contract replaces
// this file wholesale.
const availabilityStorageKey = "loknibo:provider-availability:v1";

const timeRangeSchema = z.object({ start: z.string(), end: z.string() });

const availabilitySchema = z.object({
  weekly: z
    .array(
      z.object({
        day: z.union([
          z.literal(0),
          z.literal(1),
          z.literal(2),
          z.literal(3),
          z.literal(4),
          z.literal(5),
          z.literal(6),
        ]),
        enabled: z.boolean(),
        slots: z.array(timeRangeSchema),
      }),
    )
    .length(7),
  exceptions: z.array(
    z.object({
      id: z.string(),
      date: z.string(),
      type: z.enum(["unavailable", "custom"]),
      slots: z.array(timeRangeSchema),
      note: z.string().nullable(),
    }),
  ),
  updatedAt: z.string(),
});

function createId(prefix: string): string {
  const globalCrypto = globalThis.crypto;
  if (globalCrypto && typeof globalCrypto.randomUUID === "function") {
    return `${prefix}_${globalCrypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function readStored(storage: Storage | null): ProviderAvailability | null {
  if (!storage) {
    return null;
  }

  const raw = storage.getItem(availabilityStorageKey);
  if (!raw) {
    return null;
  }

  try {
    const result = availabilitySchema.safeParse(JSON.parse(raw));
    if (result.success) {
      return result.data;
    }
  } catch {
    storage.removeItem(availabilityStorageKey);
    return null;
  }

  storage.removeItem(availabilityStorageKey);
  return null;
}

function writeStored(storage: Storage | null, availability: ProviderAvailability): void {
  storage?.setItem(availabilityStorageKey, JSON.stringify(availability));
}

// Assigns stable ids to any exception that arrives without one (e.g. a freshly
// added row), so the client never has to mint ids the backend would own.
function withExceptionIds(input: AvailabilityInput): AvailabilityInput {
  return {
    weekly: input.weekly,
    exceptions: input.exceptions.map((exception) => ({
      ...exception,
      id: exception.id || createId("exc"),
      slots: exception.type === "unavailable" ? [] : exception.slots,
      note: exception.note?.trim() ? exception.note.trim() : null,
    })),
  };
}

type MockAvailabilityServiceOptions = {
  delay?: number;
  storage?: Storage | null;
};

export function createMockAvailabilityService({
  delay = 400,
  storage = getBrowserStorage(),
}: MockAvailabilityServiceOptions = {}): AvailabilityService {
  const wait = () => new Promise((resolve) => setTimeout(resolve, delay));

  return {
    async getAvailability() {
      await wait();
      return readStored(storage) ?? emptyAvailability();
    },

    async updateAvailability(input: AvailabilityInput) {
      await wait();

      if (!isAvailabilityValid(input)) {
        throw new AvailabilityServiceError(
          "INVALID_INPUT",
          "The schedule has invalid or overlapping time ranges.",
        );
      }

      const normalized = withExceptionIds(input);
      const next: ProviderAvailability = {
        weekly: normalized.weekly,
        exceptions: [...normalized.exceptions].sort((a, b) => a.date.localeCompare(b.date)),
        updatedAt: new Date().toISOString(),
      };
      writeStored(storage, next);

      return next;
    },
  };
}

export function createUnavailableAvailabilityService(): AvailabilityService {
  return {
    getAvailability: () => Promise.resolve(emptyAvailability()),
    updateAvailability: () =>
      Promise.reject(
        new AvailabilityServiceError(
          "AVAILABILITY_UNAVAILABLE",
          "Availability is not configured for production.",
        ),
      ),
  };
}

export const availabilityService: AvailabilityService = import.meta.env.PROD
  ? createUnavailableAvailabilityService()
  : createMockAvailabilityService();
