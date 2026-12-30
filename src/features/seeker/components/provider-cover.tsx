import { cn } from "cn";

import { Icon } from "@/components/ui/icon";

import { accentForCategory } from "./category-accent";
import { iconForCategory } from "./category-icon";

// A decorative, generated banner shared by the provider card and the provider
// detail hero. It never renders a photo: the background is a brand-tinted
// gradient (see `.provider-cover` in styles.css) and the category icon is a
// faint watermark. The whole element is aria-hidden.
export function ProviderCover({
  categorySlug,
  className,
  iconClassName,
}: {
  categorySlug: string;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("provider-cover", className)}
      data-accent={accentForCategory(categorySlug)}
    >
      <Icon
        className={cn(
          "absolute -end-3 -bottom-5 size-24 -rotate-12 text-(--cover-accent) opacity-25 dark:opacity-30",
          "motion-safe:transition-transform motion-safe:duration-500",
          iconClassName,
        )}
        icon={iconForCategory(categorySlug)}
        strokeWidth={1.5}
      />
    </div>
  );
}
