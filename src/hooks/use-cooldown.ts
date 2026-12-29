import { useCallback, useEffect, useRef, useState } from "react";

// Verification codes and links can be re-requested only after this interval, to
// discourage spamming the (eventual) delivery provider.
export const VERIFICATION_RESEND_COOLDOWN_MS = 120_000;

type Cooldown = {
  // Whole seconds left before the action is available again; 0 when idle.
  secondsLeft: number;
  // Whether the action is currently on cooldown.
  isActive: boolean;
  // Begin (or restart) the cooldown from its full duration.
  start: () => void;
  // Clear the cooldown immediately.
  reset: () => void;
};

export function useCooldown(durationMs: number): Cooldown {
  const [remainingMs, setRemainingMs] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== undefined) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
    }
  }, []);

  const start = useCallback(() => {
    const endAt = Date.now() + durationMs;
    setRemainingMs(durationMs);
    clearTimer();
    intervalRef.current = setInterval(() => {
      const next = endAt - Date.now();
      if (next <= 0) {
        setRemainingMs(0);
        clearTimer();
      } else {
        setRemainingMs(next);
      }
    }, 250);
  }, [durationMs, clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setRemainingMs(0);
  }, [clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  return {
    secondsLeft: Math.ceil(remainingMs / 1000),
    isActive: remainingMs > 0,
    start,
    reset,
  };
}

// Formats a countdown as m:ss for display next to a resend action.
export function formatCooldown(secondsLeft: number): string {
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
