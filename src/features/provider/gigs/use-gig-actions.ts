import { useTranslation } from "react-i18next";

import { toastManager } from "@/components/ui/toast";

import { useProviderIdentityQuery } from "../hooks/use-provider-identity";

import { gigPublishingGaps } from "./mock-gig-service";
import type { GigStatus, ProviderGig } from "./types";
import { useDuplicateGig, useSetGigStatus } from "./use-gigs";

// Shared gig lifecycle actions, so the list and detail views behave identically:
// the same publish gate (account phone verification + content completeness), the
// same success/error toasts. The archive *confirmation* is owned by each view
// (it has its own dialog); this runs the mutation once confirmed.
export function useGigActions() {
  const { t } = useTranslation("provider");
  const { data: identity } = useProviderIdentityQuery();
  const setStatus = useSetGigStatus();
  const duplicate = useDuplicateGig();

  const changeStatus = (gig: ProviderGig, status: GigStatus) => {
    if (status === "published") {
      // Phone verification is an account-level prerequisite enforced in the UI;
      // the service separately enforces content completeness.
      if (identity?.verification.phone !== "verified" || gigPublishingGaps(gig).length > 0) {
        toastManager.add({ title: t("gigs.toast.publishBlocked"), type: "error" });
        return;
      }
    }

    const successKey =
      status === "published"
        ? gig.status === "paused"
          ? "gigs.toast.resumed"
          : "gigs.toast.published"
        : status === "paused"
          ? "gigs.toast.paused"
          : "gigs.toast.archived";

    setStatus.mutate(
      { gigId: gig.id, status },
      {
        onSuccess: () => toastManager.add({ title: t(successKey), type: "success" }),
        onError: () => toastManager.add({ title: t("gigs.toast.error"), type: "error" }),
      },
    );
  };

  const duplicateGig = (gig: ProviderGig) => {
    duplicate.mutate(gig.id, {
      onSuccess: () => toastManager.add({ title: t("gigs.toast.duplicated"), type: "success" }),
      onError: () => toastManager.add({ title: t("gigs.toast.error"), type: "error" }),
    });
  };

  return {
    changeStatus,
    duplicateGig,
    actionPending: setStatus.isPending || duplicate.isPending,
  };
}
