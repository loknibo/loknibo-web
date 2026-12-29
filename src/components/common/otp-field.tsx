import type { Ref } from "react";

import { cn } from "cn";
import { REGEXP_ONLY_DIGITS } from "input-otp";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

const codeSlotIndexes = [0, 1, 2, 3, 4, 5] as const;

type OtpFieldProps = {
  // Horizontal alignment of the code boxes. Centered on the auth screens,
  // left-aligned inside the profile contact panels.
  align?: "center" | "start";
  autoFocus?: boolean;
  disabled?: boolean;
  error?: string;
  id: string;
  label: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  onBlur?: () => void;
  onChange: (value: string) => void;
  onComplete?: () => void;
  value: string;
};

// Shared six-digit code input used by both the authentication verification
// screens and the profile phone verification panel so the two stay visually
// consistent. Each digit is its own separated, individually rounded box.
export function OtpField({
  align = "center",
  autoFocus = false,
  disabled = false,
  error,
  id,
  label,
  name,
  ref,
  onBlur,
  onChange,
  value,
  onComplete,
}: OtpFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputOTP
        ref={ref}
        aria-describedby={error ? `${hintId} ${errorId}` : hintId}
        aria-invalid={Boolean(error)}
        autoFocus={autoFocus}
        autoComplete="one-time-code"
        containerClassName={cn("gap-2", align === "start" ? "justify-start" : "justify-center")}
        disabled={disabled}
        id={id}
        inputMode="numeric"
        maxLength={6}
        name={name}
        onBlur={onBlur}
        onChange={onChange}
        onComplete={onComplete}
        pattern={REGEXP_ONLY_DIGITS}
        value={value}
      >
        {codeSlotIndexes.map((slotIndex) => (
          // One slot per group keeps every digit a standalone, fully bordered
          // box; `lg` corners override the group pill rounding so the boxes read
          // as individual inputs rather than a joined strip.
          <InputOTPGroup className="rounded-lg bg-card" key={slotIndex}>
            <InputOTPSlot
              aria-invalid={Boolean(error)}
              className="first:rounded-l-lg last:rounded-r-lg"
              index={slotIndex}
            />
          </InputOTPGroup>
        ))}
      </InputOTP>

      {error && <FieldError id={errorId}>{error}</FieldError>}
    </Field>
  );
}
