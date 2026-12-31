import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Reveal } from "./reveal";

export type NumberedStep = {
  id: string;
  title: string;
  description?: string;
};

// An ordered list of steps with locale-aware two-digit numbers, used wherever a
// public page explains a sequence.
export function NumberedSteps({ className, steps }: { className?: string; steps: NumberedStep[] }) {
  const { i18n } = useTranslation();
  const stepNumber = new Intl.NumberFormat(i18n.language, { minimumIntegerDigits: 2 });

  return (
    <ol className={cn("border-t border-border", className)}>
      {steps.map((step, index) => (
        <li className="border-b border-border" key={step.id}>
          <Reveal className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-4 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)]">
            <span
              aria-hidden="true"
              className="pt-0.5 font-medium text-muted-foreground text-sm tabular-nums"
            >
              {stepNumber.format(index + 1)}
            </span>
            <div>
              <h3 className="text-card-title">{step.title}</h3>
              {step.description ? (
                <p className="mt-2 max-w-prose leading-7 text-muted-foreground">
                  {step.description}
                </p>
              ) : null}
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
