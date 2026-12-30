import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { profileService } from "../services/mock-profile-service";
import type { ProfileAddress, UserProfile } from "../types";

export const profileQueryKey = ["profile"] as const;

export function useProfileQuery() {
  return useQuery({
    queryKey: profileQueryKey,
    queryFn: () => profileService.getProfile(),
  });
}

function useProfileMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<UserProfile>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (profile) => {
      queryClient.setQueryData(profileQueryKey, profile);
    },
  });
}

export function useUpdateFullName() {
  return useProfileMutation((fullName: string) => profileService.updateFullName(fullName));
}

export function useUpdateAvatar() {
  return useProfileMutation((dataUrl: string) => profileService.updateAvatar(dataUrl));
}

export function useRemoveAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => profileService.removeAvatar(),
    onSuccess: (profile) => {
      queryClient.setQueryData(profileQueryKey, profile);
    },
  });
}

export function useUpdateEmail() {
  return useProfileMutation((email: string) => profileService.updateEmail(email));
}

export function useUpdatePhone() {
  return useProfileMutation((phone: string) => profileService.updatePhone(phone));
}

export function useUpdateAddress() {
  return useProfileMutation((address: ProfileAddress) => profileService.updateAddress(address));
}

export function useRemoveAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => profileService.removeAddress(),
    onSuccess: (profile) => {
      queryClient.setQueryData(profileQueryKey, profile);
    },
  });
}

export function useRequestPhoneCode() {
  return useMutation({
    mutationFn: () => profileService.requestPhoneCode(),
  });
}

export function useVerifyPhoneCode() {
  return useProfileMutation((code: string) => profileService.verifyPhoneCode(code));
}

export function useRequestEmailLink() {
  return useMutation({
    mutationFn: () => profileService.requestEmailLink(),
  });
}

export function useConfirmEmailLink() {
  return useProfileMutation((token: string) => profileService.confirmEmailLink(token));
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: () => profileService.deleteAccount(),
  });
}
