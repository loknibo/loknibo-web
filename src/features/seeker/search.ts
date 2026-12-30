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
  category: z.string().optional().catch(undefined),
  area: z.string().optional().catch(undefined),
  sort: z.enum(searchSortValues).optional().catch(undefined),
  rating: z.coerce.number().min(0).max(5).optional().catch(undefined),
  verified: z.coerce.boolean().optional().catch(undefined),
});

export type SeekerSearchParams = z.infer<typeof seekerSearchSchema>;

// Maps validated URL params to the service's filter shape. Blank query and
// zero rating are treated as "no constraint".
export function toSearchFilters(params: SeekerSearchParams): SearchFilters {
  return {
    query: params.q?.trim() ? params.q.trim() : undefined,
    category: params.category,
    area: params.area?.trim() ? params.area.trim() : undefined,
    sort: params.sort,
    minRating: params.rating && params.rating > 0 ? params.rating : undefined,
    verifiedOnly: params.verified ? true : undefined,
  };
}
