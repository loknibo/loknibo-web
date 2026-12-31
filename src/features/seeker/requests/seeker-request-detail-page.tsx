import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";

import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/common/error-state";
import { LocalizedLink } from "@/components/common/localized-link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { toastManager } from "@/components/ui/toast";
import { useLocale } from "@/i18n/use-locale";
import { formatTaka } from "@/utils/locale-formatters";

import { SeekerLink } from "../components/seeker-link";
import { ServicePrice } from "../components/service-price";
import {
  useAcceptQuote,
  useCancelRequest,
  useConfirmCompletion,
  useRequestQuery,
} from "../hooks/use-seeker-requests";

import { RequestStatusBadge } from "./request-status-badge";
import type { ServiceRequest } from "./types";

const routeApi = getRouteApi("/$locale/_authenticated/seeker/requests/$requestId");

const CANCELLABLE = new Set(["pending", "accepted", "quoted"]);

export function SeekerRequestDetailsPage() {
  const { t, i18n } = useTranslation(["seeker", "common"]);
  const { requestId } = routeApi.useParams();
  const { data: request, error, isLoading, refetch } = useRequestQuery(requestId);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-6" aria-busy="true" role="status">
        <span className="sr-only">{t("common:loading")}</span>
        <Skeleton className="h-10 w-40 rounded-2xl" />
        <Skeleton className="mt-4 h-64 rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-6">
        <ErrorState
          action={{ label: t("seeker:requests.retry"), onClick: () => void refetch() }}
          dismissLabel={t("common:dismiss")}
          message={t("seeker:requests.detail.error")}
          onDismiss={() => void refetch()}
          title={t("seeker:requests.detail.errorTitle")}
        />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("seeker:requests.detail.notFoundTitle")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("seeker:requests.detail.notFound")}</p>
        <LocalizedLink
          className={buttonVariants({ className: "mt-6", variant: "outline" })}
          to="/seeker/requests"
        >
          {t("seeker:requests.detail.back")}
        </LocalizedLink>
      </div>
    );
  }

  return <RequestDetail locale={i18n.language} request={request} />;
}

function RequestDetail({ request, locale }: { request: ServiceRequest; locale: string }) {
  const { t } = useTranslation(["seeker", "common"]);
  const appLocale = useLocale();
  const cancelRequest = useCancelRequest();
  const acceptQuote = useAcceptQuote();
  const confirmCompletion = useConfirmCompletion();
  const [cancelOpen, setCancelOpen] = useState(false);

  const busy = cancelRequest.isPending || acceptQuote.isPending || confirmCompletion.isPending;

  const onActionError = () =>
    toastManager.add({ title: t("seeker:requests.actions.error"), type: "error" });

  const firstItem = request.items[0];
  const heading =
    request.items.length === 1 && firstItem
      ? t(`seeker:services.items.${firstItem.serviceSlug}` as "seeker:services.items.wiring", {
          defaultValue: firstItem.serviceSlug,
        })
      : t("seeker:requests.serviceCount", { count: request.items.length });

  const scheduleText =
    request.scheduleType === "flexible"
      ? t("seeker:requests.schedule.flexible")
      : t("seeker:requests.schedule.scheduledOn", {
          date: request.preferredDate
            ? new Date(request.preferredDate).toLocaleDateString(locale, {
                month: "long",
                day: "numeric",
                year: "numeric",
              })
            : "",
          time: request.preferredTime
            ? t(`seeker:requests.time.${request.preferredTime}` as "seeker:requests.time.morning")
            : "",
        });

  const locationParts = [
    request.location.houseNumber,
    request.location.roadNumber,
    request.location.landmark,
  ].filter((part): part is string => Boolean(part));

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-6 sm:py-10">
      <LocalizedLink
        className={buttonVariants({
          className: "-ml-2 text-muted-foreground",
          size: "sm",
          variant: "ghost",
        })}
        to="/seeker/requests"
      >
        <Icon aria-hidden="true" icon={ArrowLeft01Icon} />
        {t("seeker:requests.detail.back")}
      </LocalizedLink>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("seeker:requests.card.created", {
              date: new Date(request.createdAt).toLocaleDateString(locale, {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
            })}
          </p>
        </div>
        <RequestStatusBadge className="mt-1" status={request.status} />
      </div>

      {request.quote ? (
        <Card className="mt-5 gap-2 border-brand-primary/30 bg-brand-soft/30 p-5">
          <p className="text-sm font-medium text-muted-foreground">
            {t("seeker:requests.detail.quoteTitle")}
          </p>
          <p className="text-2xl font-semibold text-brand-primary">
            {t("seeker:requests.detail.quoteAmount", {
              amount: formatTaka(appLocale, request.quote.amount),
            })}
          </p>
          {request.quote.note ? (
            <p className="text-sm text-muted-foreground">{request.quote.note}</p>
          ) : null}
        </Card>
      ) : null}

      <DetailSection title={t("seeker:requests.detail.servicesTitle")}>
        <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
          {request.items.map((item) => (
            <li className="px-4 py-3 sm:px-5" key={item.id}>
              <div className="grid grid-cols-[1fr_auto] items-start gap-x-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {t(
                      `seeker:services.items.${item.serviceSlug}` as "seeker:services.items.wiring",
                      {
                        defaultValue: item.serviceSlug,
                      },
                    )}
                  </p>
                  {item.note ? (
                    <p className="mt-0.5 text-sm text-muted-foreground">{item.note}</p>
                  ) : null}
                </div>
                <ServicePrice locale={appLocale} pricing={item} />
              </div>
              {item.quote ? (
                <p className="mt-1.5 text-xs text-brand-primary">
                  {t("seeker:requests.detail.itemQuote", {
                    amount: formatTaka(appLocale, item.quote.amount),
                  })}
                  {item.quote.note ? ` · ${item.quote.note}` : null}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </DetailSection>

      <DetailSection title={t("seeker:requests.detail.descriptionTitle")}>
        <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
          {request.description}
        </p>
      </DetailSection>

      {request.attachments.length > 0 ? (
        <DetailSection title={t("seeker:requests.detail.photosTitle")}>
          <ul className="flex flex-wrap gap-2">
            {request.attachments.map((attachment) => (
              <li key={attachment.id}>
                <img
                  alt={attachment.name}
                  className="size-24 rounded-xl border border-border object-cover"
                  src={attachment.dataUrl}
                />
              </li>
            ))}
          </ul>
        </DetailSection>
      ) : null}

      <DetailSection title={t("seeker:requests.detail.locationTitle")}>
        <p className="text-sm text-muted-foreground">
          {request.location.label}
          {locationParts.length > 0 ? ` · ${locationParts.join(", ")}` : null}
        </p>
      </DetailSection>

      <DetailSection title={t("seeker:requests.detail.scheduleTitle")}>
        <p className="text-sm text-muted-foreground">{scheduleText}</p>
      </DetailSection>

      {request.providerId ? (
        <DetailSection title={t("seeker:requests.detail.providerTitle")}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium">
              {request.providerName ?? t("seeker:requests.card.openRequest")}
            </p>
            <SeekerLink
              className={buttonVariants({ size: "sm", variant: "outline" })}
              to={`/seeker/providers/${request.providerId}`}
            >
              {t("seeker:requests.detail.viewProvider")}
            </SeekerLink>
          </div>
        </DetailSection>
      ) : null}

      <DetailSection title={t("seeker:requests.detail.timelineTitle")}>
        <ol className="space-y-3">
          {[...request.timeline].reverse().map((entry) => (
            <li className="flex items-start gap-3" key={`${entry.status}-${entry.at}`}>
              <span
                aria-hidden="true"
                className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-primary"
              />
              <div>
                <RequestStatusBadge status={entry.status} />
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(entry.at).toLocaleString(locale, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </DetailSection>

      <div className="mt-8 flex flex-wrap gap-3">
        {request.status === "quoted" ? (
          <Button
            isLoading={acceptQuote.isPending}
            onClick={() => acceptQuote.mutate(request.id, { onError: onActionError })}
            disabled={busy}
          >
            {acceptQuote.isPending
              ? t("seeker:requests.actions.working")
              : t("seeker:requests.actions.acceptQuote")}
          </Button>
        ) : null}

        {request.status === "in_progress" ? (
          <Button
            isLoading={confirmCompletion.isPending}
            onClick={() => confirmCompletion.mutate(request.id, { onError: onActionError })}
            disabled={busy}
          >
            {confirmCompletion.isPending
              ? t("seeker:requests.actions.working")
              : t("seeker:requests.actions.confirmCompletion")}
          </Button>
        ) : null}

        {CANCELLABLE.has(request.status) ? (
          <Button
            disabled={busy}
            onClick={() => setCancelOpen(true)}
            variant="outline"
            className="text-destructive"
          >
            {t("seeker:requests.actions.cancel")}
          </Button>
        ) : null}
      </div>

      <AlertDialog onOpenChange={setCancelOpen} open={cancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("seeker:requests.actions.cancelConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("seeker:requests.actions.cancelConfirmBody")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("seeker:requests.actions.keep")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setCancelOpen(false);
                cancelRequest.mutate(request.id, { onError: onActionError });
              }}
            >
              {t("seeker:requests.actions.cancelConfirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-base font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
