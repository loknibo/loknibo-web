import { Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";

import type { OnboardingStepId } from "../types";

export type StepperItemState = "upcoming" | "current" | "complete";

export type StepperItem = {
  id: OnboardingStepId;
  title: string;
  value?: string;
  state: StepperItemState;
};

type OnboardingStepperProps = {
  items: StepperItem[];
  onEdit: (step: OnboardingStepId) => void;
};

export function OnboardingStepper({ items, onEdit }: OnboardingStepperProps) {
  const { t, i18n } = useTranslation("auth");
  const stepNumber = new Intl.NumberFormat(i18n.language);

  return (
    <aside className="hidden rounded-3xl bg-muted/50 p-7 lg:block">
      <h2 className="text-base font-semibold">{t("onboarding.stepper.title")}</h2>
      <nav aria-label={t("onboarding.progress.label")}>
        <ol className="mt-6 space-y-1">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            const isComplete = item.state === "complete";
            const statusSuffix =
              item.state === "current"
                ? t("onboarding.stepper.statusCurrent")
                : isComplete
                  ? t("onboarding.stepper.statusComplete")
                  : t("onboarding.stepper.statusUpcoming");

            const marker = (
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 grid size-7 shrink-0 place-items-center rounded-full text-xs font-medium",
                  item.state === "upcoming" &&
                    "border border-border bg-background text-muted-foreground",
                  item.state === "current" &&
                    "bg-primary text-primary-foreground ring-4 ring-primary/10",
                  isComplete && "bg-brand-soft text-brand-primary",
                )}
              >
                {isComplete ? (
                  <Icon className="size-3.5" icon={Tick02Icon} />
                ) : (
                  stepNumber.format(index + 1)
                )}
              </span>
            );

            const body = (
              <span className="flex min-w-0 flex-col">
                <span
                  className={cn(
                    "text-sm",
                    item.state === "upcoming"
                      ? "text-muted-foreground"
                      : "font-medium text-foreground",
                  )}
                >
                  {item.title}
                  <span className="sr-only"> ({statusSuffix})</span>
                </span>
                {isComplete && item.value ? (
                  <span className="text-sm break-words text-muted-foreground">{item.value}</span>
                ) : item.state === "current" ? (
                  <span className="text-sm text-muted-foreground">
                    {t("onboarding.stepper.inProgress")}
                  </span>
                ) : null}
              </span>
            );

            return (
              <li
                aria-current={item.state === "current" ? "step" : undefined}
                className="relative flex gap-3"
                key={item.id}
              >
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute start-3.5 top-9 bottom-0 w-px",
                      isComplete ? "bg-foreground/20" : "bg-border",
                    )}
                  />
                ) : null}
                {marker}
                {isComplete ? (
                  <button
                    aria-label={t("onboarding.stepper.editAction", {
                      step: item.title,
                      value: item.value ?? "",
                    })}
                    className="-mx-2 flex min-h-9 flex-1 rounded-lg px-2 py-1 text-start transition-colors duration-150 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                    onClick={() => onEdit(item.id)}
                    type="button"
                  >
                    {body}
                  </button>
                ) : (
                  <span className="flex min-h-9 flex-1 py-1">{body}</span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </aside>
  );
}
