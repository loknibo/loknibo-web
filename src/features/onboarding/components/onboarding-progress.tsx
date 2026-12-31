import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { onboardingStepOrder } from "../step-config";

type OnboardingProgressProps = {
  currentIndex: number;
};

export function OnboardingProgress({ currentIndex }: OnboardingProgressProps) {
  const { t, i18n } = useTranslation("auth");
  const formatNumber = new Intl.NumberFormat(i18n.language);

  return (
    <div className="mb-6 flex items-center gap-3 lg:hidden">
      <div aria-hidden="true" className="grid flex-1 grid-cols-4 gap-1.5">
        {onboardingStepOrder.map((step, index) => (
          <span
            className={cn(
              "h-1 rounded-full transition-colors duration-300",
              index <= currentIndex ? "bg-primary" : "bg-muted",
            )}
            key={step}
          />
        ))}
      </div>
      <p className="text-xs font-medium tabular-nums text-muted-foreground">
        {t("onboarding.progress.stepOf", {
          current: formatNumber.format(currentIndex + 1),
          total: formatNumber.format(onboardingStepOrder.length),
        })}
      </p>
    </div>
  );
}
