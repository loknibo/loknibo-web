import { cn } from "cn";
import { useTranslation } from "react-i18next";

import type { RequestStatus } from "./types";

// Status tones use semantic tokens so the badge reads the same in light and
// dark. The labels come from the shared `requests.status` keys.
const statusToneClassName: Record<RequestStatus, string> = {
  pending: "bg-muted text-muted-foreground",
  accepted: "bg-info/15 text-info",
  quoted: "bg-brand-soft text-brand-primary",
  in_progress: "bg-warning-soft text-warning",
  completed: "bg-success-soft text-success",
  cancelled: "bg-destructive-soft text-destructive",
};

export function RequestStatusBadge({
  status,
  className,
}: {
  status: RequestStatus;
  className?: string;
}) {
  const { t } = useTranslation("seeker");
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusToneClassName[status],
        className,
      )}
    >
      {t(`requests.status.${status}`)}
    </span>
  );
}
