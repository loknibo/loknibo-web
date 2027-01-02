import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { availabilityService } from "./mock-availability-service";
import type { AvailabilityInput } from "./types";

export const availabilityQueryKey = ["provider", "availability"] as const;

export function useAvailabilityQuery() {
  return useQuery({
    queryKey: availabilityQueryKey,
    queryFn: ({ signal }) => availabilityService.getAvailability(signal),
  });
}

export function useUpdateAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AvailabilityInput) => availabilityService.updateAvailability(input),
    onSuccess: (availability) => {
      queryClient.setQueryData(availabilityQueryKey, availability);
    },
  });
}
