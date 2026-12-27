import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { cn } from "@/lib/utils";

type LokniboBrandProps = {
  className?: string;
  compact?: boolean;
};

export function LokniboBrand({ className, compact = false }: LokniboBrandProps) {
  const { t } = useTranslation("common");

  return (
    <LocalizedLink
      aria-label={t("brand")}
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 rounded-md font-semibold tracking-tight",
        className,
      )}
      to="/"
    >
      <span
        aria-hidden="true"
        className="grid size-9 place-items-center rounded-lg bg-primary text-sm text-primary-foreground"
      >
        L
      </span>
      {!compact && <span>{t("brand")}</span>}
    </LocalizedLink>
  );
}
