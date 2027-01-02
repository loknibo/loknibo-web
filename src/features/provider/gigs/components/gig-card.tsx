import {
  Archive02Icon,
  Copy01Icon,
  Edit02Icon,
  MoreVerticalIcon,
  PauseIcon,
  PlayIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { ProviderCover } from "@/features/seeker/components/provider-cover";

import { ProviderLink } from "../../components/provider-link";
import { useGigPriceLabel } from "../gig-display";
import type { GigStatus, ProviderGig } from "../types";

import { GigStatusBadge } from "./gig-status-badge";

export type GigCardProps = {
  gig: ProviderGig;
  onStatusChange: (status: GigStatus) => void;
  onDuplicate: () => void;
  onArchiveRequest: () => void;
  actionPending: boolean;
};

export function GigCard({
  gig,
  onStatusChange,
  onDuplicate,
  onArchiveRequest,
  actionPending,
}: GigCardProps) {
  const { t } = useTranslation("provider");
  const { t: tSeeker } = useTranslation("seeker");
  const priceLabel = useGigPriceLabel();

  const categoryName = tSeeker(`categories.items.${gig.categorySlug}`, {
    defaultValue: gig.categorySlug,
  });
  const detailPath = `/provider/gigs/${gig.id}` as const;
  const editPath = `/provider/gigs/${gig.id}/edit` as const;
  const canEdit = gig.status !== "archived";

  return (
    <li className="group relative flex gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-border/80 sm:p-5">
      <ProviderCover
        categorySlug={gig.categorySlug}
        className="hidden h-24 w-28 shrink-0 rounded-xl sm:block"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{categoryName}</p>
            <h3 className="mt-0.5 truncate font-medium text-card-title">
              {/* The title links to the gig detail; the whole row's primary action. */}
              <ProviderLink
                className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                to={detailPath}
              >
                {gig.title}
              </ProviderLink>
            </h3>
          </div>
          <GigStatusBadge className="mt-0.5 shrink-0" status={gig.status} />
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground">{gig.shortDescription}</p>

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm">
          <span className="font-medium text-foreground">{priceLabel(gig)}</span>
          {gig.variants.length > 0 ? (
            <span className="text-muted-foreground">
              {t("gigs.card.options", { count: gig.variants.length })}
            </span>
          ) : null}
        </div>
      </div>

      {/* Relative + z-10 so the actions menu sits above the title's stretched link. */}
      <div className="relative z-10 shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                aria-label={t("gigs.actions.menu")}
                disabled={actionPending}
                size="icon-sm"
                variant="ghost"
              />
            }
          >
            <Icon aria-hidden="true" icon={MoreVerticalIcon} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<ProviderLink to={detailPath} />}>
              <Icon aria-hidden="true" icon={ViewIcon} />
              {t("gigs.actions.view")}
            </DropdownMenuItem>
            {canEdit ? (
              <DropdownMenuItem render={<ProviderLink to={editPath} />}>
                <Icon aria-hidden="true" icon={Edit02Icon} />
                {t("gigs.actions.edit")}
              </DropdownMenuItem>
            ) : null}

            {gig.status === "draft" ? (
              <DropdownMenuItem onClick={() => onStatusChange("published")}>
                <Icon aria-hidden="true" icon={PlayIcon} />
                {t("gigs.actions.publish")}
              </DropdownMenuItem>
            ) : null}
            {gig.status === "published" ? (
              <DropdownMenuItem onClick={() => onStatusChange("paused")}>
                <Icon aria-hidden="true" icon={PauseIcon} />
                {t("gigs.actions.pause")}
              </DropdownMenuItem>
            ) : null}
            {gig.status === "paused" ? (
              <DropdownMenuItem onClick={() => onStatusChange("published")}>
                <Icon aria-hidden="true" icon={PlayIcon} />
                {t("gigs.actions.resume")}
              </DropdownMenuItem>
            ) : null}

            <DropdownMenuItem onClick={onDuplicate}>
              <Icon aria-hidden="true" icon={Copy01Icon} />
              {t("gigs.actions.duplicate")}
            </DropdownMenuItem>

            {gig.status !== "archived" ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onArchiveRequest} variant="destructive">
                  <Icon aria-hidden="true" icon={Archive02Icon} />
                  {t("gigs.actions.archive")}
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
}
