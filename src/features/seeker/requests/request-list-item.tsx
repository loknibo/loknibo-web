import { useTranslation } from "react-i18next";

import { useLocale } from "@/i18n/use-locale";
import { formatClockTime } from "@/utils/locale-formatters";

import { SeekerLink } from "../components/seeker-link";

import { RequestStatusBadge } from "./request-status-badge";
import type { RequestStatus, ServiceRequest } from "./types";

export const ACTIVE_REQUEST_STATUSES: RequestStatus[] = [
  "pending",
  "accepted",
  "quoted",
  "in_progress",
];

// One request in a list: the seeker's own title, who it went to, the selected
// services, and when and where it is for.
export function RequestListItem({ request }: { request: ServiceRequest }) {
  const { t, i18n } = useTranslation(["seeker", "common"]);
  const appLocale = useLocale();
  const locale = i18n.language;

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

  const serviceNames = request.items.map((item) =>
    t(`seeker:services.items.${item.serviceSlug}` as "seeker:services.items.wiring", {
      defaultValue: item.serviceSlug,
    }),
  );
  const heading =
    request.title.trim() ||
    (serviceNames.length === 1
      ? serviceNames[0]
      : t("seeker:requests.serviceCount", { count: serviceNames.length }));

  return (
    <li>
      <SeekerLink
        className="group block rounded-3xl bg-card p-5 outline-none ring-1 ring-foreground/10 transition-[box-shadow] duration-200 hover:shadow-md hover:ring-brand-primary/40 focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
        to={`/seeker/requests/${request.id}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-card-title">{heading}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {request.providerName ?? t("seeker:requests.card.openRequest")}
            </p>
          </div>
          <RequestStatusBadge className="shrink-0" status={request.status} />
        </div>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {request.items.map((item, index) => (
            <li
              className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
              key={item.id}
            >
              {serviceNames[index]}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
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
      </SeekerLink>
    </li>
  );
}
