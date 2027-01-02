import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { gigService } from "./mock-gig-service";
import type { GigDraftInput, GigStatus, ProviderGig } from "./types";

export const gigsQueryKey = ["provider", "gigs"] as const;

export function gigQueryKey(gigId: string) {
  return [...gigsQueryKey, gigId] as const;
}

export function useGigsQuery() {
  return useQuery({
    queryKey: gigsQueryKey,
    queryFn: ({ signal }) => gigService.listGigs(signal),
  });
}

export function useGigQuery(gigId: string) {
  return useQuery({
    queryKey: gigQueryKey(gigId),
    queryFn: ({ signal }) => gigService.getGig(gigId, signal),
  });
}

function useGigWriteMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<ProviderGig>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (gig) => {
      queryClient.setQueryData(gigQueryKey(gig.id), gig);
      void queryClient.invalidateQueries({ queryKey: gigsQueryKey });
    },
  });
}

export function useCreateGig() {
  return useGigWriteMutation((input: GigDraftInput) => gigService.createGig(input));
}

export function useUpdateGig(gigId: string) {
  return useGigWriteMutation((input: GigDraftInput) => gigService.updateGig(gigId, input));
}

export function useSetGigStatus() {
  return useGigWriteMutation((variables: { gigId: string; status: GigStatus }) =>
    gigService.setStatus(variables.gigId, variables.status),
  );
}

export function useDuplicateGig() {
  return useGigWriteMutation((gigId: string) => gigService.duplicateGig(gigId));
}
