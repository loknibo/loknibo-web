import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

import type { GigStatus } from "../types";

// A gig's own lifecycle status. Tones reuse the semantic tokens already used by
// the provider profile's verification badge so status reads consistently across
// the workspace.
const statusTone: Record<GigStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  published: "bg-success-soft text-success-foreground",
  paused: "bg-warning-soft text-warning-foreground",
  archived: "border border-border bg-transparent text-muted-foreground",
};

export function GigStatusBadge({ status, className }: { status: GigStatus; className?: string }) {
  const { t } = useTranslation("provider");

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusTone[status],
        className,
      )}
    >
      {t(`gigs.status.${status}`)}
    </span>
  );
}
