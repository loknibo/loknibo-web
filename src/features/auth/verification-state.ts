import { verificationChallengeSchema } from "./schemas";
import type { CredentialAuthMethod, VerificationChallenge, VerificationPurpose } from "./types";

declare module "@tanstack/react-router" {
  interface HistoryState {
    authVerification?: VerificationChallenge;
  }
}

export function readVerificationChallenge(
  state: unknown,
  method: CredentialAuthMethod | undefined,
  purpose: VerificationPurpose | undefined,
): VerificationChallenge | null {
  const result = verificationChallengeSchema.safeParse(state);

  if (!result.success || result.data.method !== method || result.data.purpose !== purpose) {
    return null;
  }

  return result.data;
}
