import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { requestService } from "../requests/mock-request-service";
import type { CreateServiceRequestInput, ServiceRequest } from "../requests/types";

export const requestsQueryKey = ["seeker", "requests"] as const;

export function requestQueryKey(requestId: string) {
  return ["seeker", "requests", requestId] as const;
}

export function useRequestsQuery() {
  return useQuery({
    queryKey: requestsQueryKey,
    queryFn: ({ signal }) => requestService.listRequests(signal),
  });
}

export function useRequestQuery(requestId: string) {
  return useQuery({
    queryKey: requestQueryKey(requestId),
    queryFn: ({ signal }) => requestService.getRequest(requestId, signal),
  });
}

export function useCreateRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateServiceRequestInput) => requestService.createRequest(input),
    onSuccess: (request) => {
      queryClient.setQueryData(requestQueryKey(request.id), request);
      void queryClient.invalidateQueries({ queryKey: requestsQueryKey });
    },
  });
}

// Shared cache update for the seeker-driven status transitions: the returned
// request becomes the detail cache and the list is refreshed from the boundary.
function useRequestTransition(mutationFn: (requestId: string) => Promise<ServiceRequest>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (request) => {
      queryClient.setQueryData(requestQueryKey(request.id), request);
      void queryClient.invalidateQueries({ queryKey: requestsQueryKey });
    },
  });
}

export function useCancelRequest() {
  return useRequestTransition((requestId) => requestService.cancelRequest(requestId));
}

export function useAcceptQuote() {
  return useRequestTransition((requestId) => requestService.acceptQuote(requestId));
}

export function useConfirmCompletion() {
  return useRequestTransition((requestId) => requestService.confirmCompletion(requestId));
}
