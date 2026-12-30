import { CheckmarkBadge01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

import { Icon } from "@/components/ui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Loknibo's own verification mark — one of the few legitimate solid-teal marks.
// The meaning never depends on the tooltip: the trigger carries role="img" and
// an aria-label, so screen readers always announce it. On a card the trigger is
// not a tab stop (focusable=false) to avoid an extra stop inside the card link;
// on the detail hero it is focusable so keyboard users can open the tooltip.
export function VerifiedBadge({
  label,
  focusable = false,
  iconClassName,
}: {
  label: string;
  focusable?: boolean;
  iconClassName?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label}
        className={cn(
          "relative z-[1] inline-flex shrink-0 rounded-full outline-none",
          focusable && "focus-visible:ring-2 focus-visible:ring-ring/50",
        )}
        render={<span />}
        role="img"
        tabIndex={focusable ? 0 : -1}
      >
        <Icon
          aria-hidden="true"
          className={cn("size-4 text-brand-primary", iconClassName)}
          icon={CheckmarkBadge01Icon}
        />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
