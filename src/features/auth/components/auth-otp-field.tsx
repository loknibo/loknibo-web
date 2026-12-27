import type { Ref } from "react";

import { REGEXP_ONLY_DIGITS } from "input-otp";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

const codeSlotIndexes = [0, 1, 2, 3, 4, 5] as const;

type AuthOtpFieldProps = {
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

export function AuthOtpField({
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
        onComplete={onComplete}
        pattern={REGEXP_ONLY_DIGITS}
        value={value}
      >
        <InputOTPGroup className="bg-card">
          {codeSlotIndexes.map((slotIndex) => (
            <InputOTPSlot aria-invalid={Boolean(error)} index={slotIndex} key={slotIndex} />
          ))}
        </InputOTPGroup>
      </InputOTP>

      {error && <FieldError id={errorId}>{error}</FieldError>}
    </Field>
  );
}
