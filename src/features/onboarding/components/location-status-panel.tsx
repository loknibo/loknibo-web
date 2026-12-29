import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  Gps01Icon,
  LocationOffline01Icon,
} from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";

import type { GeolocationStatus } from "../hooks/use-geolocation";

type LocationStatusPanelProps = {
  status: GeolocationStatus;
  onRequest: () => void;
  onUseManual: () => void;
};

export function LocationStatusPanel({ status, onRequest, onUseManual }: LocationStatusPanelProps) {
  const { t } = useTranslation("auth");

  return (
    <div className="rounded-xl border border-border bg-muted/40 p-4">
      <div className="flex flex-col gap-3" role="status">
        {status === "idle" || status === "unsupported" ? (
          <>
            <p className="text-sm leading-6 text-muted-foreground">
              {t("onboarding.location.current.hint")}
            </p>
            <Button
              className="w-full sm:w-auto"
              onClick={onRequest}
              type="button"
              variant="outline"
            >
              <Icon icon={Gps01Icon} />
              {t("onboarding.location.current.share")}
            </Button>
          </>
        ) : null}

        {status === "requesting" ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner />
            {t("onboarding.location.current.requesting")}
          </p>
        ) : null}

        {status === "granted" ? (
          <div className="flex items-start gap-3">
            <Icon
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-success-foreground"
              icon={CheckmarkCircle02Icon}
              strokeWidth={1.8}
            />
            <div className="flex flex-1 flex-col gap-2">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {t("onboarding.location.current.addedTitle")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("onboarding.location.current.addedHint")}
                </p>
              </div>
              <Button
                className="w-fit px-0"
                onClick={onRequest}
                size="sm"
                type="button"
                variant="link"
              >
                {t("onboarding.location.current.update")}
              </Button>
            </div>
          </div>
        ) : null}

        {status === "denied" || status === "unavailable" ? (
          <div className="flex items-start gap-3">
            <Icon
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-warning-foreground"
              icon={status === "denied" ? LocationOffline01Icon : Alert02Icon}
              strokeWidth={1.8}
            />
            <div className="flex flex-1 flex-col gap-3">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {t(
                    status === "denied"
                      ? "onboarding.location.current.deniedTitle"
                      : "onboarding.location.current.unavailableTitle",
                  )}
                </p>
                <p className="text-sm leading-6 text-muted-foreground">
                  {t(
                    status === "denied"
                      ? "onboarding.location.current.deniedHint"
                      : "onboarding.location.current.unavailableHint",
                  )}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button onClick={onRequest} size="sm" type="button" variant="outline">
                  {t("onboarding.location.current.retry")}
                </Button>
                <Button onClick={onUseManual} size="sm" type="button" variant="ghost">
                  {t("onboarding.location.current.useManual")}
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
