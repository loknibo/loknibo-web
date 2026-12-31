import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";

import { useRequestsQuery } from "../hooks/use-seeker-requests";

import { ACTIVE_REQUEST_STATUSES, RequestListItem } from "./request-list-item";
import type { ServiceRequest } from "./types";

export function SeekerRequestsPage() {
  const { t } = useTranslation(["seeker", "common"]);
  const { data: requests, error, isLoading, refetch } = useRequestsQuery();

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-app-title">{t("seeker:requests.heading")}</h1>
          <p className="mt-2 text-muted-foreground">{t("seeker:requests.subtitle")}</p>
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
          <RequestGroups requests={requests} />
        )
      ) : null}
    </div>
  );
}

function RequestGroups({ requests }: { requests: ServiceRequest[] }) {
  const { t } = useTranslation("seeker");
  const active = requests.filter((request) => ACTIVE_REQUEST_STATUSES.includes(request.status));
  const closed = requests.filter((request) => !ACTIVE_REQUEST_STATUSES.includes(request.status));

  return (
    <div className="mt-10 space-y-10">
      {active.length > 0 ? (
        <section aria-label={t("requests.groups.active")}>
          <h2 className="mb-4 text-sm font-medium text-muted-foreground">
            {t("requests.groups.active")}
          </h2>
          <ul className="space-y-4">
            {active.map((request) => (
              <RequestListItem key={request.id} request={request} />
            ))}
          </ul>
        </section>
      ) : null}

      {closed.length > 0 ? (
        <section aria-label={t("requests.groups.closed")}>
          <h2 className="mb-4 text-sm font-medium text-muted-foreground">
            {t("requests.groups.closed")}
          </h2>
          <ul className="space-y-4">
            {closed.map((request) => (
              <RequestListItem key={request.id} request={request} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function EmptyState() {
  const { t } = useTranslation("seeker");
  return (
    <div className="mt-10 rounded-3xl bg-muted/50 px-6 py-14 text-center">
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
