import { cn } from "cn";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Icon, type IconProps } from "@/components/ui/icon";
import { RadioGroupItem } from "@/components/ui/radio-group";

type OnboardingChoiceCardProps = {
  value: string;
  icon: IconProps["icon"];
  title: string;
  description: string;
  disabled?: boolean;
  invalid?: boolean;
};

export function OnboardingChoiceCard({
  value,
  icon,
  title,
  description,
  disabled,
  invalid,
}: OnboardingChoiceCardProps) {
  return (
    <FieldLabel
      className={cn(
        "rounded-2xl border-border bg-card transition-[border-color,background-color,box-shadow] duration-150 *:data-[slot=field]:p-4 sm:*:data-[slot=field]:p-5",
        "not-has-data-checked:hover:border-foreground/20 not-has-data-checked:hover:bg-muted/50",
        "has-data-checked:border-primary/70 has-data-checked:bg-primary/4 has-data-checked:shadow-[inset_0_0_0_1px_var(--primary)] dark:has-data-checked:bg-primary/8",
      )}
    >
      <Field orientation="horizontal">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-foreground transition-colors duration-150 group-has-data-checked/field-label:bg-brand-soft group-has-data-checked/field-label:text-brand-primary"
        >
          <Icon className="size-5" icon={icon} />
        </span>
        <FieldContent>
          <FieldTitle className="text-base font-semibold">{title}</FieldTitle>
          <FieldDescription className="text-sm leading-6">{description}</FieldDescription>
        </FieldContent>
        <RadioGroupItem aria-invalid={invalid} className="mt-1" disabled={disabled} value={value} />
      </Field>
    </FieldLabel>
  );
}
