import { cn } from "cn";

// Shared styling for every control in the seeker filter bar (Sort, Category,
// Area, Rating, Verified, the mobile "Filters" trigger, and the drawer chips),
// so they read as one cohesive toolbar on desktop and mobile alike.
export const filterTriggerClassName =
  "group/pill inline-flex h-8 max-w-60 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-input bg-popover px-3 text-sm font-medium text-foreground outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-[popup-open]:bg-accent/50 sm:h-7 dark:bg-input/32 dark:hover:bg-input/64";

export const filterTriggerActiveClassName =
  "border-brand-primary bg-brand-soft/40 text-brand-primary hover:bg-brand-soft/60 data-[popup-open]:bg-brand-soft/60 dark:bg-brand-soft/40 dark:hover:bg-brand-soft/60";

export function filterPill(active?: boolean, className?: string) {
  return cn(filterTriggerClassName, active && filterTriggerActiveClassName, className);
}

// The trailing dropdown chevron shared by the facet triggers. Rotates when its
// popup is open (via the `group/pill` marker above).
export const filterChevronClassName =
  "size-4 opacity-70 transition-transform duration-150 group-data-[popup-open]/pill:rotate-180 motion-reduce:transition-none";
