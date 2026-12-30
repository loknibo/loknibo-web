import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { seekerService } from "../services/mock-seeker-service";

export const savedProviderIdsQueryKey = ["seeker", "saved", "ids"] as const;
export const savedProvidersQueryKey = ["seeker", "saved", "list"] as const;

export function useSavedProviderIds() {
  return useQuery({
    queryKey: savedProviderIdsQueryKey,
    queryFn: ({ signal }) => seekerService.listSavedProviderIds(signal),
    staleTime: 60 * 1000,
  });
}

export function useSavedProviders() {
  return useQuery({
    queryKey: savedProvidersQueryKey,
    queryFn: ({ signal }) => seekerService.listSavedProviders(signal),
  });
}

// Toggles a provider's saved state with an optimistic id-set update so the save
// control responds immediately. On error the previous ids are restored; on
// settle the saved list is invalidated so it reflects the server truth.
export function useToggleSavedProvider() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ providerId, saved }: { providerId: string; saved: boolean }) =>
      seekerService.setProviderSaved(providerId, saved),
    onMutate: async ({ providerId, saved }) => {
      await queryClient.cancelQueries({ queryKey: savedProviderIdsQueryKey });
      const previous = queryClient.getQueryData<string[]>(savedProviderIdsQueryKey) ?? [];
      const next = saved
        ? Array.from(new Set([...previous, providerId]))
        : previous.filter((id) => id !== providerId);
      queryClient.setQueryData(savedProviderIdsQueryKey, next);
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context) {
        queryClient.setQueryData(savedProviderIdsQueryKey, context.previous);
      }
    },
    onSuccess: (ids) => {
      queryClient.setQueryData(savedProviderIdsQueryKey, ids);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: savedProvidersQueryKey });
    },
  });
}
