import { useState } from "react";

import {
  Archive02Icon,
  ArrowLeft01Icon,
  Copy01Icon,
  Edit02Icon,
  MoreVerticalIcon,
  PauseIcon,
  PlayIcon,
} from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Alert } from "@/components/ui/alert";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { ProviderCover } from "@/features/seeker/components/provider-cover";
import { useLocale } from "@/i18n/use-locale";
import { formatTaka } from "@/utils/locale-formatters";

import { ProviderLink } from "../components/provider-link";
import { ProviderPage } from "../components/provider-page";

import { GigStatusBadge } from "./components/gig-status-badge";
import { useGigPriceLabel } from "./gig-display";
import type { GigPriceUnit, ProviderGig } from "./types";
import { isPricedModel } from "./types";
import { useGigActions } from "./use-gig-actions";
import { useGigQuery } from "./use-gigs";

export function GigDetailPage({ gigId }: { gigId: string }) {
  const { t } = useTranslation("provider");
  const { data: gig, isLoading, isError } = useGigQuery(gigId);

  if (isLoading) {
    return (
      <ProviderPage>
        <Skeleton className="h-8 w-40 rounded-lg" />
        <div className="mt-6 space-y-4" aria-busy="true" role="status">
          <span className="sr-only">{t("meta.gigs.title")}</span>
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </ProviderPage>
    );
  }

  if (isError || !gig) {
    return (
      <ProviderPage>
        <BackLink />
        <Alert className="mt-6" variant="destructive">
          {t("gigs.editor.errors.notFound")}
        </Alert>
      </ProviderPage>
    );
  }

  return <GigDetail gig={gig} />;
}

function GigDetail({ gig }: { gig: ProviderGig }) {
  const { t } = useTranslation("provider");
  const { t: tSeeker } = useTranslation("seeker");
  const locale = useLocale();
  const priceLabel = useGigPriceLabel();
  const { changeStatus, duplicateGig, actionPending } = useGigActions();
  const [archiveOpen, setArchiveOpen] = useState(false);

  const categoryName = tSeeker(`categories.items.${gig.categorySlug}`, {
    defaultValue: gig.categorySlug,
  });
  const serviceName = tSeeker(`services.items.${gig.serviceSlug}`, {
    defaultValue: gig.serviceSlug,
  });
  const editPath = `/provider/gigs/${gig.id}/edit`;

  return (
    <ProviderPage>
      <BackLink />

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
        <ProviderCover categorySlug={gig.categorySlug} className="h-32 w-full rounded-none" />
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              {categoryName} · {serviceName}
            </p>
            <h1 className="mt-1 text-app-title">{gig.title}</h1>
            <div className="mt-2 flex items-center gap-2">
              <GigStatusBadge status={gig.status} />
              <span className="font-medium text-foreground">{priceLabel(gig)}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {gig.status !== "archived" ? (
              <ProviderLink className={buttonVariants({ variant: "outline" })} to={editPath}>
                <Icon aria-hidden="true" icon={Edit02Icon} />
                {t("gigs.actions.edit")}
              </ProviderLink>
            ) : null}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    aria-label={t("gigs.actions.menu")}
                    disabled={actionPending}
                    size="icon"
                    variant="outline"
                  />
                }
              >
                <Icon aria-hidden="true" icon={MoreVerticalIcon} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {gig.status === "draft" || gig.status === "paused" ? (
                  <DropdownMenuItem onClick={() => changeStatus(gig, "published")}>
                    <Icon aria-hidden="true" icon={PlayIcon} />
                    {t(gig.status === "paused" ? "gigs.actions.resume" : "gigs.actions.publish")}
                  </DropdownMenuItem>
                ) : null}
                {gig.status === "published" ? (
                  <DropdownMenuItem onClick={() => changeStatus(gig, "paused")}>
                    <Icon aria-hidden="true" icon={PauseIcon} />
                    {t("gigs.actions.pause")}
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onClick={() => duplicateGig(gig)}>
                  <Icon aria-hidden="true" icon={Copy01Icon} />
                  {t("gigs.actions.duplicate")}
                </DropdownMenuItem>
                {gig.status !== "archived" ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setArchiveOpen(true)} variant="destructive">
                      <Icon aria-hidden="true" icon={Archive02Icon} />
                      {t("gigs.actions.archive")}
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6">
        <Section title={t("gigs.detail.pricing")}>
          <p className="text-sm">
            <span className="font-medium">
              {t(`gigs.editor.pricing.models.${gig.pricingModel}`)}
            </span>
            {isPricedModel(gig.pricingModel) && gig.price !== null ? (
              <span className="text-muted-foreground">
                {" "}
                · {formatTaka(locale, gig.price)}
                {gig.priceUnit ? ` / ${t(`gigs.editor.pricing.units.${gig.priceUnit}`)}` : ""}
              </span>
            ) : null}
          </p>

          {gig.variants.length > 0 ? (
            <div className="mt-4">
              <h3 className="text-sm font-medium">{t("gigs.detail.options")}</h3>
              <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
                {gig.variants.map((variant) => (
                  <li
                    className="flex items-baseline justify-between gap-4 px-3 py-2"
                    key={variant.id}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{variant.name}</p>
                      {variant.description ? (
                        <p className="text-xs text-muted-foreground">{variant.description}</p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-sm tabular-nums">
                      {formatTaka(locale, variant.amount)}
                      {variant.unit
                        ? ` / ${t(`gigs.editor.pricing.units.${variant.unit as GigPriceUnit}`)}`
                        : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {gig.additionalCharges.length > 0 ? (
            <div className="mt-4">
              <h3 className="text-sm font-medium">{t("gigs.detail.charges")}</h3>
              <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
                {gig.additionalCharges.map((charge) => (
                  <li
                    className="flex items-baseline justify-between gap-4 px-3 py-2"
                    key={charge.id}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{charge.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {t(
                          charge.kind === "optional"
                            ? "gigs.detail.chargeOptional"
                            : "gigs.detail.chargeConditional",
                        )}
                        {charge.note ? ` · ${charge.note}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm tabular-nums">
                      {formatTaka(locale, charge.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Section>

        {gig.description ? (
          <Section title={t("gigs.editor.details.descriptionLabel")}>
            <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">
              {gig.description}
            </p>
          </Section>
        ) : null}

        {gig.included || gig.excluded ? (
          <Section title={t("gigs.detail.includes")}>
            <div className="grid gap-4 sm:grid-cols-2">
              {gig.included ? (
                <div>
                  <h3 className="text-sm font-medium">{t("gigs.detail.includes")}</h3>
                  <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                    {gig.included}
                  </p>
                </div>
              ) : null}
              {gig.excluded ? (
                <div>
                  <h3 className="text-sm font-medium">{t("gigs.detail.excludes")}</h3>
                  <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                    {gig.excluded}
                  </p>
                </div>
              ) : null}
            </div>
          </Section>
        ) : null}

        <Section title={t("gigs.detail.serviceAreas")}>
          {gig.serviceAreas.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {gig.serviceAreas.map((area) => (
                <li
                  className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground"
                  key={area}
                >
                  {area}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t("gigs.detail.noAreas")}</p>
          )}
        </Section>
      </div>

      <AlertDialog onOpenChange={setArchiveOpen} open={archiveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("gigs.archiveConfirm.title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("gigs.archiveConfirm.body")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("gigs.archiveConfirm.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                setArchiveOpen(false);
                changeStatus(gig, "archived");
              }}
              variant="destructive"
            >
              {t("gigs.archiveConfirm.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ProviderPage>
  );
}

function BackLink() {
  const { t } = useTranslation("provider");
  return (
    <ProviderLink
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      to="/provider/gigs"
    >
      <Icon aria-hidden="true" className="size-4" icon={ArrowLeft01Icon} />
      {t("gigs.detail.back")}
    </ProviderLink>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-app-section">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
