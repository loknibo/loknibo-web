import { Alert02Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

import { Icon } from "@/components/ui/icon";

type VerificationBadgeProps = {
  verified: boolean;
  // Accessible name for the verified state. It is exposed to assistive tech
  // only: the normal verified state shows a subtle check icon with no visible
  // "Verified" label, per the profile contact design.
  verifiedLabel: string;
  unverifiedLabel: string;
};

// Status is conveyed by icon together with either visible text (unverified) or
// screen-reader-only text (verified), never colour alone, to meet the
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
      <Icon
        aria-hidden="true"
        className="size-4"
        icon={verified ? CheckmarkCircle02Icon : Alert02Icon}
        strokeWidth={1.8}
      />
      {verified ? <span className="sr-only">{verifiedLabel}</span> : unverifiedLabel}
    </span>
  );
}
