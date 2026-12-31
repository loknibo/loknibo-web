import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/i18n/use-locale";
import { formatClockTime } from "@/utils/locale-formatters";

import { SeekerLink } from "../components/seeker-link";
import { useRequestsQuery } from "../hooks/use-seeker-requests";

import { RequestStatusBadge } from "./request-status-badge";
import type { RequestStatus, ServiceRequest } from "./types";

const ACTIVE_STATUSES: RequestStatus[] = ["pending", "accepted", "quoted", "in_progress"];

export function SeekerRequestsPage() {
  const { t, i18n } = useTranslation(["seeker", "common"]);
  const { data: requests, error, isLoading, refetch } = useRequestsQuery();

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-6 sm:py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("seeker:requests.heading")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("seeker:requests.subtitle")}</p>
        </div>
        <LocalizedLink className={buttonVariants({ size: "lg" })} to="/seeker/requests/new">
          <Icon aria-hidden="true" icon={PlusSignIcon} />
          <span className="hidden sm:inline">{t("seeker:requests.new")}</span>
        </LocalizedLink>
      </div>

      {isLoading ? (
        <div className="mt-6 space-y-3" aria-busy="true" role="status">
          <span className="sr-only">{t("common:loading")}</span>
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      ) : null}

      {error ? (
        <div className="mt-6">
          <ErrorState
            action={{ label: t("seeker:requests.retry"), onClick: () => void refetch() }}
            dismissLabel={t("common:dismiss")}
            message={t("seeker:requests.error")}
            onDismiss={() => void refetch()}
            title={t("seeker:requests.errorTitle")}
          />
        </div>
      ) : null}

      {requests && !error ? (
        requests.length === 0 ? (
          <EmptyState />
        ) : (
          <RequestGroups locale={i18n.language} requests={requests} />
        )
      ) : null}
    </div>
  );
}

function RequestGroups({ requests, locale }: { requests: ServiceRequest[]; locale: string }) {
  const { t } = useTranslation("seeker");
  const active = requests.filter((request) => ACTIVE_STATUSES.includes(request.status));
  const closed = requests.filter((request) => !ACTIVE_STATUSES.includes(request.status));

  return (
    <div className="mt-6 space-y-8">
      {active.length > 0 ? (
        <section aria-label={t("requests.groups.active")}>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            {t("requests.groups.active")}
          </h2>
          <ul className="space-y-3">
            {active.map((request) => (
              <RequestListItem key={request.id} locale={locale} request={request} />
            ))}
          </ul>
        </section>
      ) : null}

      {closed.length > 0 ? (
        <section aria-label={t("requests.groups.closed")}>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            {t("requests.groups.closed")}
          </h2>
          <ul className="space-y-3">
            {closed.map((request) => (
              <RequestListItem key={request.id} locale={locale} request={request} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function RequestListItem({ request, locale }: { request: ServiceRequest; locale: string }) {
  const { t } = useTranslation(["seeker", "common"]);
  const appLocale = useLocale();

  const scheduleText =
    request.scheduleType === "flexible"
      ? t("seeker:requests.schedule.flexible")
      : t("seeker:requests.schedule.scheduledOn", {
          date: request.preferredDate
            ? new Date(request.preferredDate).toLocaleDateString(locale, {
                month: "short",
                day: "numeric",
              })
            : "",
          time: request.preferredTime ? formatClockTime(appLocale, request.preferredTime) : "",
        });

  const firstItem = request.items[0];
  const heading =
    request.items.length === 1 && firstItem
      ? t(`seeker:services.items.${firstItem.serviceSlug}` as "seeker:services.items.wiring", {
          defaultValue: firstItem.serviceSlug,
        })
      : t("seeker:requests.serviceCount", { count: request.items.length });

  return (
    <li>
      <SeekerLink
        className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        to={`/seeker/requests/${request.id}`}
      >
        <Card className="gap-3 p-4 transition-shadow hover:ring-brand-primary/40">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium">{heading}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {request.providerName ?? t("seeker:requests.card.openRequest")}
              </p>
            </div>
            <RequestStatusBadge status={request.status} />
          </div>
          <p className="line-clamp-2 text-sm text-muted-foreground">{request.description}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>{request.location.label}</span>
            <span aria-hidden="true">·</span>
            <span>{scheduleText}</span>
            <span aria-hidden="true">·</span>
            <span>
              {t("seeker:requests.card.created", {
                date: new Date(request.createdAt).toLocaleDateString(locale, {
                  month: "short",
                  day: "numeric",
                }),
              })}
            </span>
          </div>
        </Card>
      </SeekerLink>
    </li>
  );
}

function EmptyState() {
  const { t } = useTranslation("seeker");
  return (
    <div className="mt-10 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
      <h2 className="text-lg font-semibold tracking-tight">{t("requests.empty.title")}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        {t("requests.empty.body")}
      </p>
      <LocalizedLink
        className={buttonVariants({ className: "mt-5", size: "lg", variant: "outline" })}
        to="/seeker/categories"
      >
        {t("requests.empty.cta")}
      </LocalizedLink>
    </div>
  );
}
