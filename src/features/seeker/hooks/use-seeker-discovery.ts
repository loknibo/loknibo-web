import { useQuery } from "@tanstack/react-query";

import { seekerService } from "../services/mock-seeker-service";
import type { SeekerLocation } from "../types";

export const seekerCategoriesQueryKey = ["seeker", "categories"] as const;

export function seekerNearbyProvidersQueryKey(locationLabel: string | null) {
  return ["seeker", "providers", "nearby", locationLabel ?? "any"] as const;
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: seekerCategoriesQueryKey,
    queryFn: ({ signal }) => seekerService.listCategories(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useNearbyProvidersQuery(location: SeekerLocation | null) {
  return useQuery({
    queryKey: seekerNearbyProvidersQueryKey(location?.label ?? null),
    queryFn: ({ signal }) => seekerService.listNearbyProviders({ location }, signal),
    staleTime: 60 * 1000,
  });
}
