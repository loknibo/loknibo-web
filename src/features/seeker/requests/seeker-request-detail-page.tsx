import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";

import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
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
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { toastManager } from "@/components/ui/toast";
import { useLocale } from "@/i18n/use-locale";
import { formatClockTime, formatTaka } from "@/utils/locale-formatters";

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
      <div
        className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-10"
        aria-busy="true"
        role="status"
      >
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
          className={buttonVariants({ className: "mt-6", size: "lg", variant: "outline" })}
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
    request.title.trim() ||
    (request.items.length === 1 && firstItem
      ? t(`seeker:services.items.${firstItem.serviceSlug}` as "seeker:services.items.wiring", {
          defaultValue: firstItem.serviceSlug,
        })
      : t("seeker:requests.serviceCount", { count: request.items.length }));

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
          time: request.preferredTime ? formatClockTime(appLocale, request.preferredTime) : "",
        });

  const locationParts = [
    request.location.houseNumber,
    request.location.roadNumber,
    request.location.landmark,
  ].filter((part): part is string => Boolean(part));

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
      <LocalizedLink
        className={buttonVariants({
          className: "-ms-2 text-muted-foreground",
          size: "sm",
          variant: "ghost",
        })}
        to="/seeker/requests"
      >
        <Icon aria-hidden="true" className="rtl:rotate-180" icon={ArrowLeft01Icon} />
        {t("seeker:requests.detail.back")}
      </LocalizedLink>

      <header className="rise-in mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-app-title text-balance">{heading}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("seeker:requests.card.created", {
              date: new Date(request.createdAt).toLocaleDateString(locale, {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
            })}
          </p>
        </div>
        <RequestStatusBadge className="w-fit shrink-0 sm:mt-2" status={request.status} />
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <aside className="lg:order-2">
          <div className="space-y-4 lg:sticky lg:top-24">
            {request.quote ? (
              <div className="rounded-3xl bg-brand-soft/40 p-6 ring-1 ring-brand-primary/25">
                <p className="text-sm font-medium text-muted-foreground">
                  {t("seeker:requests.detail.quoteTitle")}
                </p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-brand-primary tabular-nums">
                  {t("seeker:requests.detail.quoteAmount", {
                    amount: formatTaka(appLocale, request.quote.amount),
                  })}
                </p>
                {request.quote.note ? (
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {request.quote.note}
                  </p>
                ) : null}
              </div>
            ) : null}

            {request.providerId ? (
              <div className="rounded-3xl bg-card p-6 ring-1 ring-foreground/10">
                <h2 className="text-sm font-medium text-muted-foreground">
                  {t("seeker:requests.detail.providerTitle")}
                </h2>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="font-medium">
                    {request.providerName ?? t("seeker:requests.card.openRequest")}
                  </p>
                  <SeekerLink
                    className={buttonVariants({ size: "sm", variant: "outline" })}
                    to={`/seeker/providers/${request.providerId}`}
                  >
                    {t("seeker:requests.detail.viewProvider")}
                  </SeekerLink>
                </div>
              </div>
            ) : null}

            {request.status === "quoted" ||
            request.status === "in_progress" ||
            CANCELLABLE.has(request.status) ? (
              <div className="flex flex-col gap-2.5">
                {request.status === "quoted" ? (
                  <Button
                    disabled={busy}
                    isLoading={acceptQuote.isPending}
                    onClick={() => acceptQuote.mutate(request.id, { onError: onActionError })}
                    size="lg"
                  >
                    {t("seeker:requests.actions.acceptQuote")}
                  </Button>
                ) : null}

                {request.status === "in_progress" ? (
                  <Button
                    disabled={busy}
                    isLoading={confirmCompletion.isPending}
                    onClick={() => confirmCompletion.mutate(request.id, { onError: onActionError })}
                    size="lg"
                  >
                    {t("seeker:requests.actions.confirmCompletion")}
                  </Button>
                ) : null}

                {CANCELLABLE.has(request.status) ? (
                  <Button
                    className="text-destructive"
                    disabled={busy}
                    onClick={() => setCancelOpen(true)}
                    size="lg"
                    variant="outline"
                  >
                    {t("seeker:requests.actions.cancel")}
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </aside>

        <div className="min-w-0 lg:order-1">
          <DetailSection first title={t("seeker:requests.detail.servicesTitle")}>
            <ul className="divide-y divide-border overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/10">
              {request.items.map((item) => (
                <li className="px-5 py-4 sm:px-6" key={item.id}>
                  <div className="grid grid-cols-[1fr_auto] items-start gap-x-6">
                    <div className="min-w-0">
                      <p className="font-medium">
                        {t(
                          `seeker:services.items.${item.serviceSlug}` as "seeker:services.items.wiring",
                          {
                            defaultValue: item.serviceSlug,
                          },
                        )}
                      </p>
                      {item.note ? (
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.note}</p>
                      ) : null}
                    </div>
                    <ServicePrice locale={appLocale} pricing={item} />
                  </div>
                  {item.quote ? (
                    <p className="mt-2 text-sm text-brand-primary">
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
            <p className="max-w-prose whitespace-pre-wrap leading-7 text-foreground">
              {request.description}
            </p>
          </DetailSection>

          {request.attachments.length > 0 ? (
            <DetailSection title={t("seeker:requests.detail.photosTitle")}>
              <ul className="flex flex-wrap gap-3">
                {request.attachments.map((attachment) => (
                  <li key={attachment.id}>
                    <img
                      alt={attachment.name}
                      className="size-28 rounded-2xl object-cover ring-1 ring-foreground/10"
                      src={attachment.dataUrl}
                    />
                  </li>
                ))}
              </ul>
            </DetailSection>
          ) : null}

          <div className="grid gap-x-8 sm:grid-cols-2">
            <DetailSection title={t("seeker:requests.detail.locationTitle")}>
              <p className="text-foreground">
                {request.location.label}
                {locationParts.length > 0 ? (
                  <span className="block text-sm text-muted-foreground">
                    {locationParts.join(", ")}
                  </span>
                ) : null}
              </p>
            </DetailSection>

            <DetailSection title={t("seeker:requests.detail.scheduleTitle")}>
              <p className="text-foreground">{scheduleText}</p>
            </DetailSection>
          </div>

          <DetailSection title={t("seeker:requests.detail.timelineTitle")}>
            <ol className="relative space-y-5 ps-6 before:absolute before:inset-y-2 before:start-[5px] before:w-px before:bg-border">
              {[...request.timeline].reverse().map((entry, index) => (
                <li className="relative" key={`${entry.status}-${entry.at}`}>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -start-6 top-1 size-[11px] rounded-full ring-4 ring-background",
                      index === 0 ? "bg-brand-primary" : "bg-muted-foreground/40",
                    )}
                  />
                  <RequestStatusBadge status={entry.status} />
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {new Date(entry.at).toLocaleString(locale, {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </li>
              ))}
            </ol>
          </DetailSection>
        </div>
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

function DetailSection({
  title,
  first = false,
  children,
}: {
  title: string;
  first?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={first ? undefined : "mt-10"}>
      <h2 className="mb-4 text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
