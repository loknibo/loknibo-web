import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { seekerService } from "../services/mock-seeker-service";
import type { SearchFilters, SeekerLocation } from "../types";

export const seekerCategoriesQueryKey = ["seeker", "categories"] as const;

export const seekerCatalogServicesQueryKey = ["seeker", "catalog-services"] as const;

export const seekerWorkHighlightsQueryKey = ["seeker", "work-highlights"] as const;

export const seekerServiceAreasQueryKey = ["seeker", "areas"] as const;

export function seekerNearbyProvidersQueryKey(locationLabel: string | null) {
  return ["seeker", "providers", "nearby", locationLabel ?? "any"] as const;
}

export function seekerCategoryQueryKey(slug: string) {
  return ["seeker", "categories", slug] as const;
}

export function seekerSearchQueryKey(filters: SearchFilters) {
  return ["seeker", "search", filters] as const;
}

export function seekerProviderQueryKey(providerId: string) {
  return ["seeker", "provider", providerId] as const;
}

export function seekerProviderMatchesQueryKey(serviceSlugs: string[], area: string | null) {
  return ["seeker", "matches", [...serviceSlugs].sort(), area ?? "any"] as const;
}

export function useProviderMatchesQuery(
  serviceSlugs: string[],
  area: string | null,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: seekerProviderMatchesQueryKey(serviceSlugs, area),
    queryFn: ({ signal }) =>
      seekerService.matchProviders({ serviceSlugs, area: area ?? undefined }, signal),
    enabled: (options?.enabled ?? true) && serviceSlugs.length > 0,
  });
}

export function useProviderQuery(providerId: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: seekerProviderQueryKey(providerId),
    queryFn: ({ signal }) => seekerService.getProvider(providerId, signal),
    enabled: options?.enabled ?? true,
  });
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: seekerCategoriesQueryKey,
    queryFn: ({ signal }) => seekerService.listCategories(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCatalogServicesQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: seekerCatalogServicesQueryKey,
    queryFn: ({ signal }) => seekerService.listCatalogServices(signal),
    staleTime: 5 * 60 * 1000,
    enabled: options?.enabled ?? true,
  });
}

export function useServiceAreasQuery() {
  return useQuery({
    queryKey: seekerServiceAreasQueryKey,
    queryFn: ({ signal }) => seekerService.listServiceAreas(signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCategoryQuery(slug: string) {
  return useQuery({
    queryKey: seekerCategoryQueryKey(slug),
    queryFn: ({ signal }) => seekerService.getCategory(slug, signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSearchQuery(filters: SearchFilters, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: seekerSearchQueryKey(filters),
    queryFn: ({ signal }) => seekerService.search(filters, signal),
    // Keep the previous results visible while a refined query loads, so filter
    // and sort changes do not flash an empty screen.
    placeholderData: keepPreviousData,
    enabled: options?.enabled ?? true,
  });
}

export function useNearbyProvidersQuery(location: SeekerLocation | null) {
  return useQuery({
    queryKey: seekerNearbyProvidersQueryKey(location?.label ?? null),
    queryFn: ({ signal }) => seekerService.listNearbyProviders({ location }, signal),
    staleTime: 60 * 1000,
  });
}

export function useWorkHighlightsQuery() {
  return useQuery({
    queryKey: seekerWorkHighlightsQueryKey,
    queryFn: ({ signal }) => seekerService.listWorkHighlights(signal),
    staleTime: 5 * 60 * 1000,
  });
}
