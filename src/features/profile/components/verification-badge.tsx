import { Alert02Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";

type VerificationBadgeProps = {
  verified: boolean;
  verifiedLabel: string;
  unverifiedLabel: string;
};

// Status is conveyed by icon and text together, never colour alone, to meet the
// non-colour-reliance requirement.
export function VerificationBadge({
  unverifiedLabel,
  verified,
  verifiedLabel,
}: VerificationBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium",
        verified ? "text-primary" : "text-muted-foreground",
      )}
    >
      <HugeiconsIcon
        aria-hidden="true"
        className="size-4"
        icon={verified ? CheckmarkCircle02Icon : Alert02Icon}
        strokeWidth={1.8}
      />
      {verified ? verifiedLabel : unverifiedLabel}
    </span>
  );
}
