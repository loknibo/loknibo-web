import type { ReactNode } from "react";

import { cn } from "cn";
import { useTranslation } from "react-i18next";

// Shared chrome for provider-workspace pages, so every page reads as one
// product: a constrained content column, a consistent page header, and an
// honest "in progress" placeholder for pages whose feature lands in a later
// phase.

export function ProviderPage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-12", className)}>
      {children}
    </div>
  );
}

export function ProviderPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-app-title">{title}</h1>
        {description ? (
          <p className="mt-2 text-muted-foreground text-pretty">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

// Pages whose feature is planned for a later phase. It is deliberately not a
// fabricated screen: it states plainly that the feature is being built next.
type InProgressPage = "gigs" | "requests" | "jobs" | "availability" | "settings";

export function ProviderInProgress({ page }: { page: InProgressPage }) {
  const { t } = useTranslation("provider");

  return (
    <ProviderPage>
      <ProviderPageHeader
        title={t(`meta.${page}.title`)}
        description={t(`meta.${page}.description`)}
      />
      <div className="mt-8 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-14 text-center">
        <span className="inline-flex items-center rounded-full bg-brand-soft/60 px-3 py-1 text-xs font-medium text-brand-primary">
          {t("inProgress.badge")}
        </span>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground">
          {t("inProgress.body")}
        </p>
      </div>
    </ProviderPage>
  );
}
