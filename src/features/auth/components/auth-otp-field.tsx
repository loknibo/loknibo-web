import type { Ref } from "react";

import { REGEXP_ONLY_DIGITS } from "input-otp";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

const codeSlotIndexes = [0, 1, 2, 3, 4, 5] as const;

type AuthOtpFieldProps = {
  autoFocus?: boolean;
  disabled?: boolean;
  error?: string;
  hint: string;
  id: string;
  label: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  onBlur?: () => void;
  onChange: (value: string) => void;
  value: string;
};

export function AuthOtpField({
  autoFocus = false,
  disabled = false,
  error,
  hint,
  id,
  label,
  name,
  ref,
  onBlur,
  onChange,
  value,
}: AuthOtpFieldProps) {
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
        containerClassName="justify-center"
        disabled={disabled}
        id={id}
        inputMode="numeric"
        maxLength={6}
        name={name}
        onBlur={onBlur}
        onChange={onChange}
        pattern={REGEXP_ONLY_DIGITS}
        value={value}
      >
        <InputOTPGroup className="gap-0 bg-card">
          {codeSlotIndexes.map((slotIndex) => (
            <InputOTPSlot
              aria-invalid={Boolean(error)}
              className="size-11 sm:size-12"
              index={slotIndex}
              key={slotIndex}
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <FieldDescription className="text-center" id={hintId}>
        {hint}
      </FieldDescription>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </Field>
  );
}
