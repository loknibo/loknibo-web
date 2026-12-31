import { useTranslation } from "react-i18next";

import { SeeAllLink } from "@/components/common/see-all-link";

import { useRequestsQuery } from "../hooks/use-seeker-requests";
import { ACTIVE_REQUEST_STATUSES, RequestListItem } from "../requests/request-list-item";

// The seeker's open requests, so the next step is one tap from home. Hidden
// when there is nothing in progress; the requests page owns loading and error
// states.
export function ActiveRequests() {
  const { t } = useTranslation("seeker");
  const { data: requests } = useRequestsQuery();
  const active = (requests ?? []).filter((request) =>
    ACTIVE_REQUEST_STATUSES.includes(request.status),
  );

  if (active.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="active-requests-heading" className="mt-14">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-app-section" id="active-requests-heading">
          {t("home.activeRequestsTitle")}
        </h2>
        <SeeAllLink to="/seeker/requests">{t("home.allRequests")}</SeeAllLink>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {active.slice(0, 2).map((request) => (
          <RequestListItem key={request.id} request={request} />
        ))}
      </ul>
    </section>
  );
}
