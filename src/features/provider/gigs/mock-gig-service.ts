import { z } from "zod";

import { findCatalogServiceBySlug } from "@/features/seeker/services/mock-seeker-service";
import { getBrowserStorage } from "@/lib/browser-storage";

import type { GigDraftInput, GigService, GigStatus, ProviderGig } from "./types";
import { GigServiceError, isPricedModel } from "./types";

// Development-only stand-in for the provider-gig endpoints. A gig is the
// provider's own authored data, so create/update/duplicate and the
// draft→published→paused→archived lifecycle are genuine authoring operations
// (not the cross-actor state machines that remain Open product decisions).
// Gigs are persisted to local storage under a versioned key so the workspace
// survives a refresh. Real server-side persistence, media upload, ownership and
// discovery indexing are documented backend gaps; the real contract replaces
// this file wholesale.
const gigsStorageKey = "loknibo:provider-gigs:v1";

const gigPriceUnitSchema = z.enum(["job", "hour", "unit", "sqft", "visit"]);

const gigPricingModelSchema = z.enum([
  "fixed",
  "starting",
  "hourly",
  "per_unit",
  "per_sqft",
  "inspection",
  "quote",
  "negotiable",
]);

const gigStatusSchema = z.enum(["draft", "published", "paused", "archived"]);

const gigSchema = z.object({
  id: z.string(),
  serviceSlug: z.string(),
  categorySlug: z.string(),
  subcategorySlug: z.string().nullable(),
  title: z.string(),
  shortDescription: z.string(),
  description: z.string(),
  included: z.string().nullable(),
  excluded: z.string().nullable(),
  pricingModel: gigPricingModelSchema,
  price: z.number().nullable(),
  priceUnit: gigPriceUnitSchema.nullable(),
  variants: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      description: z.string().nullable(),
      amount: z.number(),
      unit: gigPriceUnitSchema.nullable(),
    }),
  ),
  additionalCharges: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      amount: z.number(),
      kind: z.enum(["optional", "conditional"]),
      note: z.string().nullable(),
    }),
  ),
  media: z.array(z.object({ id: z.string(), dataUrl: z.string(), name: z.string() })),
  coverMediaId: z.string().nullable(),
  serviceAreas: z.array(z.string()),
  availabilityMode: z.enum(["inherit", "custom"]),
  status: gigStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
  publishedAt: z.string().nullable(),
});

const gigsSchema = z.array(gigSchema);

function createId(prefix: string): string {
  const globalCrypto = globalThis.crypto;
  if (globalCrypto && typeof globalCrypto.randomUUID === "function") {
    return `${prefix}_${globalCrypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function readStoredGigs(storage: Storage | null): ProviderGig[] {
  if (!storage) {
    return [];
  }

  const raw = storage.getItem(gigsStorageKey);
  if (!raw) {
    return [];
  }

  try {
    const result = gigsSchema.safeParse(JSON.parse(raw));
    if (result.success) {
      return result.data;
    }
  } catch {
    storage.removeItem(gigsStorageKey);
    return [];
  }

  storage.removeItem(gigsStorageKey);
  return [];
}

function writeStoredGigs(storage: Storage | null, gigs: ProviderGig[]): void {
  storage?.setItem(gigsStorageKey, JSON.stringify(gigs));
}

// Which publishing requirements a gig does not yet satisfy. Used both to block
// a publish transition here and to surface missing fields in the editor. A
// provider's phone-verification gate is an account-level concern enforced at the
// UI and, in the real system, server-side; it is not part of gig completeness.
export function gigPublishingGaps(
  gig: Pick<
    ProviderGig,
    | "serviceSlug"
    | "title"
    | "shortDescription"
    | "description"
    | "pricingModel"
    | "price"
    | "variants"
    | "serviceAreas"
  >,
): string[] {
  const gaps: string[] = [];

  if (!gig.serviceSlug) {
    gaps.push("service");
  }
  if (gig.title.trim().length < 3) {
    gaps.push("title");
  }
  if (gig.shortDescription.trim().length === 0) {
    gaps.push("shortDescription");
  }
  if (gig.description.trim().length === 0) {
    gaps.push("description");
  }
  if (isPricedModel(gig.pricingModel)) {
    const hasBasePrice = gig.price !== null && gig.price > 0;
    const hasVariantPrice = gig.variants.some((variant) => variant.amount > 0);
    if (!hasBasePrice && !hasVariantPrice) {
      gaps.push("pricing");
    }
  }
  if (gig.serviceAreas.length === 0) {
    gaps.push("serviceAreas");
  }

  return gaps;
}

// Legal next statuses for a gig. Archive is terminal; a published gig can be
// paused and resumed; a draft can be published directly once complete.
const allowedTransitions: Record<GigStatus, readonly GigStatus[]> = {
  draft: ["published", "archived"],
  published: ["paused", "archived"],
  paused: ["published", "archived"],
  archived: [],
};

// The authored content fields, excluding the service-owned id/status/timestamps.
type NormalizedGigContent = Omit<
  ProviderGig,
  "id" | "status" | "createdAt" | "updatedAt" | "publishedAt"
>;

function normalizeInput(input: GigDraftInput): NormalizedGigContent {
  const catalogEntry = findCatalogServiceBySlug(input.serviceSlug);
  if (!catalogEntry) {
    throw new GigServiceError(
      "INVALID_INPUT",
      `Unknown catalog service: ${input.serviceSlug || "(none)"}.`,
    );
  }

  const priced = isPricedModel(input.pricingModel);
  // The cover must reference a media item actually present; otherwise fall back
  // to the first item (or null) so a dangling id can never be persisted.
  const coverMediaId =
    input.coverMediaId && input.media.some((item) => item.id === input.coverMediaId)
      ? input.coverMediaId
      : (input.media[0]?.id ?? null);

  return {
    serviceSlug: catalogEntry.slug,
    categorySlug: catalogEntry.categorySlug,
    subcategorySlug: catalogEntry.subcategorySlug,
    title: input.title.trim(),
    shortDescription: input.shortDescription.trim(),
    description: input.description.trim(),
    included: input.included?.trim() ? input.included.trim() : null,
    excluded: input.excluded?.trim() ? input.excluded.trim() : null,
    pricingModel: input.pricingModel,
    price: priced ? input.price : null,
    priceUnit: priced ? input.priceUnit : null,
    variants: priced ? input.variants : [],
    additionalCharges: input.additionalCharges,
    media: input.media,
    coverMediaId,
    serviceAreas: input.serviceAreas,
    availabilityMode: input.availabilityMode,
  };
}

type MockGigServiceOptions = {
  delay?: number;
  storage?: Storage | null;
};

export function createMockGigService({
  delay = 400,
  storage = getBrowserStorage(),
}: MockGigServiceOptions = {}): GigService {
  const wait = () => new Promise((resolve) => setTimeout(resolve, delay));

  const findOrThrow = (gigs: ProviderGig[], gigId: string): ProviderGig => {
    const gig = gigs.find((item) => item.id === gigId);
    if (!gig) {
      throw new GigServiceError("NOT_FOUND", "Gig not found.");
    }
    return gig;
  };

  return {
    async listGigs() {
      await wait();
      return readStoredGigs(storage).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },

    async getGig(gigId: string) {
      await wait();
      return readStoredGigs(storage).find((item) => item.id === gigId) ?? null;
    },

    async createGig(input: GigDraftInput) {
      await wait();
      const gigs = readStoredGigs(storage);
      const now = new Date().toISOString();
      const gig: ProviderGig = {
        id: createId("gig"),
        ...normalizeInput(input),
        status: "draft",
        createdAt: now,
        updatedAt: now,
        publishedAt: null,
      };
      writeStoredGigs(storage, [gig, ...gigs]);
      return gig;
    },

    async updateGig(gigId: string, input: GigDraftInput) {
      await wait();
      const gigs = readStoredGigs(storage);
      const current = findOrThrow(gigs, gigId);
      const next: ProviderGig = {
        ...current,
        ...normalizeInput(input),
        updatedAt: new Date().toISOString(),
      };
      writeStoredGigs(
        storage,
        gigs.map((item) => (item.id === gigId ? next : item)),
      );
      return next;
    },

    async setStatus(gigId: string, status: GigStatus) {
      await wait();
      const gigs = readStoredGigs(storage);
      const current = findOrThrow(gigs, gigId);

      if (status === current.status) {
        return current;
      }
      if (!allowedTransitions[current.status].includes(status)) {
        throw new GigServiceError(
          "INVALID_TRANSITION",
          `A ${current.status} gig cannot move to ${status}.`,
        );
      }
      if (status === "published") {
        const gaps = gigPublishingGaps(current);
        if (gaps.length > 0) {
          throw new GigServiceError(
            "NOT_PUBLISHABLE",
            "This gig is missing required details.",
            gaps,
          );
        }
      }

      const next: ProviderGig = {
        ...current,
        status,
        publishedAt:
          status === "published"
            ? (current.publishedAt ?? new Date().toISOString())
            : current.publishedAt,
        updatedAt: new Date().toISOString(),
      };
      writeStoredGigs(
        storage,
        gigs.map((item) => (item.id === gigId ? next : item)),
      );
      return next;
    },

    async duplicateGig(gigId: string) {
      await wait();
      const gigs = readStoredGigs(storage);
      const current = findOrThrow(gigs, gigId);
      const now = new Date().toISOString();
      const copy: ProviderGig = {
        ...current,
        id: createId("gig"),
        status: "draft",
        createdAt: now,
        updatedAt: now,
        publishedAt: null,
      };
      writeStoredGigs(storage, [copy, ...gigs]);
      return copy;
    },
  };
}

export function createUnavailableGigService(): GigService {
  const unavailable = (): Promise<never> =>
    Promise.reject(
      new GigServiceError("GIG_UNAVAILABLE", "Gig data is not configured for production."),
    );

  return {
    listGigs: () => Promise.resolve([]),
    getGig: () => Promise.resolve(null),
    createGig: unavailable,
    updateGig: unavailable,
    setStatus: unavailable,
    duplicateGig: unavailable,
  };
}

export const gigService: GigService = import.meta.env.PROD
  ? createUnavailableGigService()
  : createMockGigService();
