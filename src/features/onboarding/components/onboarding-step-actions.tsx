import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

type OnboardingStepActionsProps = {
  continueLabel: string;
  isSubmitting?: boolean;
  backLabel?: string;
  onBack?: () => void;
  skipLabel?: string;
  onSkip?: () => void;
};

export function OnboardingStepActions({
  continueLabel,
  isSubmitting,
  backLabel,
  onBack,
  skipLabel,
  onSkip,
}: OnboardingStepActionsProps) {
  return (
    <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      {onBack ? (
        <Button className="w-full sm:w-auto" onClick={onBack} type="button" variant="ghost">
          <Icon icon={ArrowLeft01Icon} />
          {backLabel}
        </Button>
      ) : null}
      <div
        className={cn(
          "flex flex-col-reverse gap-3 sm:flex-row sm:items-center",
          !onBack && "sm:ms-auto",
        )}
      >
        {onSkip ? (
          <Button className="w-full sm:w-auto" onClick={onSkip} type="button" variant="ghost">
            {skipLabel}
          </Button>
        ) : null}
        <Button
          className="w-full sm:w-auto sm:min-w-32"
          isLoading={isSubmitting}
          size="lg"
          type="submit"
        >
          {continueLabel}
          <Icon icon={ArrowRight01Icon} />
        </Button>
      </div>
    </div>
  );
}
