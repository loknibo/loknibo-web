import { Skeleton } from "@/components/ui/skeleton";

// Loading placeholder shaped like the provider card (cover, avatar, text and
// footer) so grids don't reflow when real data arrives.
export function ProviderCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl ring-1 ring-foreground/10">
      <Skeleton className="h-20 rounded-none" />
      <div className="px-4 pb-4">
        <Skeleton className="-mt-7 size-14 rounded-full ring-4 ring-card" />
        <Skeleton className="mt-3 h-4 w-32 rounded-md" />
        <Skeleton className="mt-2 h-3 w-40 rounded-md" />
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <Skeleton className="h-3 w-16 rounded-md" />
          <Skeleton className="h-3 w-12 rounded-md" />
        </div>
      </div>
    </div>
  );
}
