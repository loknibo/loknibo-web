import { normalizeBangladeshiPhone } from "@/features/auth/schemas";
import { markSessionOnboarded } from "@/features/auth/services/mock-auth-service";

import { onboardingLocationSchema, onboardingModeSchema, onboardingPhoneSchema } from "../schemas";
import type {
  OnboardingCompleteInput,
  OnboardingCompleteResult,
  OnboardingService,
} from "../types";

export const mockOnboardingErrorCodes = [
  "INVALID_LOCATION",
  "DUPLICATE_PHONE",
  "STEP_CONFLICT",
  "UNAUTHORIZED",
  "NETWORK_ERROR",
  "SERVER_ERROR",
  "ONBOARDING_UNAVAILABLE",
] as const;

export type MockOnboardingErrorCode = (typeof mockOnboardingErrorCodes)[number];

export class OnboardingServiceError extends Error {
  readonly code: MockOnboardingErrorCode;

  constructor(code: MockOnboardingErrorCode, message: string) {
    super(message);
    this.name = "OnboardingServiceError";
    this.code = code;
  }
}

// Mobile numbers the mock auth boundary already treats as taken. Keeping the
// set aligned means a number rejected at registration is also rejected here.
const takenPhoneNumbers = ["01712345678", "01812345678"];
const networkFailurePhoneNumber = "01912345678";

type MockOnboardingServiceOptions = {
  delay?: number;
};

export function createMockOnboardingService({
  delay = 500,
}: MockOnboardingServiceOptions = {}): OnboardingService {
  const wait = () => new Promise((resolve) => setTimeout(resolve, delay));

  return {
    async complete(input: OnboardingCompleteInput): Promise<OnboardingCompleteResult> {
      await wait();

      if (!onboardingModeSchema.safeParse({ mode: input.mode }).success) {
        throw new OnboardingServiceError(
          "STEP_CONFLICT",
          "Choose how you'll start before finishing.",
        );
      }

      if (input.location && !onboardingLocationSchema.safeParse(input.location).success) {
        throw new OnboardingServiceError("INVALID_LOCATION", "The provided location is invalid.");
      }

      if (input.phone) {
        const parsed = onboardingPhoneSchema.safeParse({ phone: input.phone });

        if (!parsed.success) {
          throw new OnboardingServiceError(
            "SERVER_ERROR",
            "The submitted mobile number is invalid.",
          );
        }

        const normalized = normalizeBangladeshiPhone(input.phone);

        if (normalized === networkFailurePhoneNumber) {
          throw new OnboardingServiceError("NETWORK_ERROR", "Mock network request failed.");
        }

        if (takenPhoneNumbers.includes(normalized)) {
          throw new OnboardingServiceError(
            "DUPLICATE_PHONE",
            "An account already uses this mobile number.",
          );
        }
      }

      const session = markSessionOnboarded(true);

      if (!session) {
        throw new OnboardingServiceError("UNAUTHORIZED", "Sign in before completing onboarding.");
      }

      return { redirectTo: "/app" };
    },
  };
}

export function createUnavailableOnboardingService(): OnboardingService {
  return {
    complete: () =>
      Promise.reject(
        new OnboardingServiceError(
          "ONBOARDING_UNAVAILABLE",
          "Onboarding is not configured for production.",
        ),
      ),
  };
}

export const onboardingService: OnboardingService = import.meta.env.PROD
  ? createUnavailableOnboardingService()
  : createMockOnboardingService();
