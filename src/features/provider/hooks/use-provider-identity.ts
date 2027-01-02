import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { providerService } from "../services/mock-provider-service";
import type { ProviderIdentity, ProviderIdentityPatch, ProviderOnboardingInput } from "../types";

export const providerIdentityQueryKey = ["provider", "identity"] as const;

export function useProviderIdentityQuery() {
  return useQuery({
    queryKey: providerIdentityQueryKey,
    queryFn: ({ signal }) => providerService.getIdentity(signal),
  });
}

function useIdentityMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<ProviderIdentity>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (identity) => {
      queryClient.setQueryData(providerIdentityQueryKey, identity);
    },
  });
}

export function useCompleteProviderOnboarding() {
  return useIdentityMutation((input: ProviderOnboardingInput) =>
    providerService.completeOnboarding(input),
  );
}

export function useUpdateProviderIdentity() {
  return useIdentityMutation((patch: ProviderIdentityPatch) =>
    providerService.updateIdentity(patch),
  );
}
