import { z } from "zod";

import type { SearchFilters, SearchSort } from "./types";

export const searchSortValues = [
  "relevance",
  "rating",
  "nearest",
] as const satisfies readonly SearchSort[];

// URL search params are the source of truth for the search page, so every field
// is optional and tolerant: an unknown or malformed value falls back rather
// than throwing, keeping shared and hand-edited URLs resilient.
export const seekerSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
  // One or more category slugs. A single `?category=electrical` (or a
  // hand-edited URL) is coerced to a one-item list so shared and legacy links
  // stay resilient; anything malformed falls back to no category filter.
  category: z
    .preprocess(
      (value) => (value === undefined ? undefined : Array.isArray(value) ? value : [value]),
      z.array(z.string()).optional(),
    )
    .catch(undefined),
  area: z.string().optional().catch(undefined),
  sort: z.enum(searchSortValues).optional().catch(undefined),
  // Only the two minimum ratings the UI offers are accepted; any other value
  // (e.g. a hand-edited `?rating=3`) falls back to no rating filter so the
  // control never shows an active pill with a label it can't represent.
  rating: z.coerce
    .number()
    .refine((value) => value === 4 || value === 4.5)
    .optional()
    .catch(undefined),
  verified: z.coerce.boolean().optional().catch(undefined),
});

export type SeekerSearchParams = z.infer<typeof seekerSearchSchema>;

// Maps validated URL params to the service's filter shape. Blank query, zero
// rating, and an empty category list are treated as "no constraint".
export function toSearchFilters(params: SeekerSearchParams): SearchFilters {
  return {
    query: params.q?.trim() ? params.q.trim() : undefined,
    category: params.category?.length ? params.category : undefined,
    area: params.area?.trim() ? params.area.trim() : undefined,
    sort: params.sort,
    minRating: params.rating && params.rating > 0 ? params.rating : undefined,
    verifiedOnly: params.verified ? true : undefined,
  };
}
