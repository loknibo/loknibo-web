import {
  Location01Icon,
  SmartPhone01Icon,
  Tick02Icon,
  UserSwitchIcon,
} from "@hugeicons/core-free-icons";

import type { IconProps } from "@/components/ui/icon";

import type { OnboardingStepId } from "./types";

export const onboardingStepOrder = ["mode", "location", "phone", "review"] as const;

export const onboardingStepIcons: Record<OnboardingStepId, IconProps["icon"]> = {
  mode: UserSwitchIcon,
  location: Location01Icon,
  phone: SmartPhone01Icon,
  review: Tick02Icon,
};

export function getStepIndex(step: OnboardingStepId): number {
  return onboardingStepOrder.indexOf(step);
}
