import type { ComponentProps } from "react";

import { cn } from "cn";

import { Input } from "@/components/ui/input";

export type PhoneNumberInputProps = ComponentProps<typeof Input> & {
  prefix?: string;
};

export function PhoneNumberInput({ className, prefix = "+880", ...props }: PhoneNumberInputProps) {
  return (
    <div className="relative">
      <Input
        {...props}
        className={cn("bg-card ps-18 pr-3", className)}
        inputMode="tel"
        type="tel"
      />
      <span className="pointer-events-none absolute inset-y-0 inset-s-0 flex items-center border-e border-border px-3 text-sm font-medium text-muted-foreground">
        {prefix}
      </span>
    </div>
  );
}
