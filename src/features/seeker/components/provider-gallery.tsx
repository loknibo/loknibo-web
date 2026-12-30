import { type KeyboardEvent, useState } from "react";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  PlayIcon,
  ZoomInAreaIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

import type { ProviderPortfolioItem } from "../types";

type GalleryFilter = "all" | "image" | "video";

// Seeker-facing provider work gallery. It receives only published items (the
// backend boundary enforces visibility); here it renders responsive, lazily
// loaded thumbnails and a lightbox for full viewing. Videos are represented by
// a poster thumbnail with a play affordance and are only loaded once opened, so
// the grid never auto-downloads every video. The section hides itself entirely
// when there is no published media.
export function ProviderGallery({ items }: { items: ProviderPortfolioItem[] }) {
  const { t } = useTranslation("seeker");
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (items.length === 0) {
    return null;
  }

  const hasImages = items.some((item) => item.mediaType === "image");
  const hasVideos = items.some((item) => item.mediaType === "video");
  const showFilter = hasImages && hasVideos;

  const visible = filter === "all" ? items : items.filter((item) => item.mediaType === filter);

  const filters: Array<{ value: GalleryFilter; label: string }> = [
    { value: "all", label: t("profile.gallery.filterAll") },
    { value: "image", label: t("profile.gallery.filterPhotos") },
    { value: "video", label: t("profile.gallery.filterVideos") },
  ];

  const serviceName = (item: ProviderPortfolioItem): string | null =>
    item.serviceSlug
      ? t(`services.items.${item.serviceSlug}`, { defaultValue: item.serviceSlug })
      : null;

  const itemLabel = (item: ProviderPortfolioItem): string => {
    if (item.title) {
      return item.title;
    }
    return item.mediaType === "video"
      ? t("profile.gallery.videoLabel")
      : t("profile.gallery.photoLabel");
  };

  return (
    <section aria-labelledby="gallery-heading" className="border-t border-border py-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight" id="gallery-heading">
          {t("profile.galleryTitle")}
          <span className="ms-1.5 font-normal text-muted-foreground tabular-nums">
            {items.length}
          </span>
        </h2>
        {showFilter ? (
          <SegmentedControl aria-label={t("profile.gallery.filterLabel")} role="group" size="sm">
            {filters.map((option) => {
              const active = filter === option.value;
              return (
                <SegmentedControlItem
                  aria-pressed={active}
                  data-pressed={active ? "" : undefined}
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                >
                  {option.label}
                </SegmentedControlItem>
              );
            })}
          </SegmentedControl>
        ) : null}
      </div>

      <ul className="gap-3 [column-fill:balance] sm:columns-3 columns-2">
        {visible.map((item, index) => {
          const service = serviceName(item);
          return (
            <li className="mb-3 break-inside-avoid" key={item.id}>
              <button
                aria-label={t("profile.gallery.viewItem", { title: itemLabel(item) })}
                className="group relative block w-full overflow-hidden rounded-2xl bg-muted outline-2 outline-transparent ring-1 ring-foreground/10 transition-[outline-color] focus-visible:outline-ring"
                onClick={() => setActiveIndex(index)}
                type="button"
              >
                <img
                  alt=""
                  className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                  src={item.thumbnailUrl}
                />
                {item.mediaType === "video" ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 grid place-items-center bg-black/25"
                  >
                    <span className="grid size-12 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm">
                      <Icon className="size-6 translate-x-0.5" icon={PlayIcon} />
                    </span>
                  </span>
                ) : null}
                {item.title || service ? (
                  <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-linear-to-t from-black/70 to-transparent p-3 pt-8 text-start">
                    {item.title ? (
                      <span className="line-clamp-1 text-sm font-medium text-white">
                        {item.title}
                      </span>
                    ) : null}
                    {service ? (
                      <span className="w-fit rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                        {service}
                      </span>
                    ) : null}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>

      <GalleryLightbox
        activeIndex={activeIndex}
        items={visible}
        onIndexChange={setActiveIndex}
        serviceName={serviceName}
      />
    </section>
  );
}

function GalleryLightbox({
  items,
  activeIndex,
  onIndexChange,
  serviceName,
}: {
  items: ProviderPortfolioItem[];
  activeIndex: number | null;
  onIndexChange: (index: number | null) => void;
  serviceName: (item: ProviderPortfolioItem) => string | null;
}) {
  const { t } = useTranslation("seeker");
  const [zoomed, setZoomed] = useState(false);

  const open = activeIndex !== null;
  const item = open ? items[activeIndex] : undefined;
  const canNavigate = items.length > 1;

  // Moving to another item always drops any zoom, so a zoomed image never
  // carries over to the next one.
  const go = (delta: number) => {
    if (activeIndex === null || items.length === 0) {
      return;
    }
    const next = (activeIndex + delta + items.length) % items.length;
    setZoomed(false);
    onIndexChange(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canNavigate) {
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  };

  const service = item ? serviceName(item) : null;

  return (
    <DialogPrimitive.Root
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setZoomed(false);
          onIndexChange(null);
        }
      }}
      open={open}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/90 duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Popup
          className="fixed inset-0 z-50 flex flex-col outline-none duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
          onKeyDown={onKeyDown}
        >
          <DialogPrimitive.Title className="sr-only">
            {t("profile.gallery.viewerTitle")}
          </DialogPrimitive.Title>

          <div className="flex shrink-0 items-center justify-between gap-3 p-4 text-white">
            <span className="text-sm tabular-nums text-white/80">
              {activeIndex !== null
                ? t("profile.gallery.counter", {
                    current: activeIndex + 1,
                    total: items.length,
                  })
                : null}
            </span>
            <div className="flex items-center gap-2">
              {item?.mediaType === "image" ? (
                <button
                  aria-label={zoomed ? t("profile.gallery.zoomOut") : t("profile.gallery.zoomIn")}
                  aria-pressed={zoomed}
                  className="grid size-10 place-items-center rounded-full bg-white/10 text-white outline-2 outline-transparent transition-colors hover:bg-white/20 focus-visible:outline-white"
                  onClick={() => setZoomed((value) => !value)}
                  type="button"
                >
                  <Icon className="size-5" icon={ZoomInAreaIcon} />
                </button>
              ) : null}
              <DialogPrimitive.Close
                aria-label={t("profile.gallery.close")}
                className="grid size-10 place-items-center rounded-full bg-white/10 text-white outline-2 outline-transparent transition-colors hover:bg-white/20 focus-visible:outline-white"
              >
                <Icon className="size-5" icon={Cancel01Icon} />
              </DialogPrimitive.Close>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4">
            {canNavigate ? (
              <button
                aria-label={t("profile.gallery.previous")}
                className="absolute inset-s-2 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white outline-2 outline-transparent transition-colors hover:bg-white/20 focus-visible:outline-white sm:inset-s-4"
                onClick={() => go(-1)}
                type="button"
              >
                <Icon icon={ArrowLeft01Icon} />
              </button>
            ) : null}

            <div
              className={cn(
                "flex h-full w-full items-center justify-center",
                zoomed && "overflow-auto",
              )}
            >
              {item?.mediaType === "video" ? (
                // Rendered only for the active item, so no video is loaded until
                // the seeker opens it.
                <video
                  autoPlay
                  className="max-h-full max-w-full rounded-lg"
                  controls
                  playsInline
                  poster={item.thumbnailUrl}
                  src={item.mediaUrl}
                >
                  <track kind="captions" />
                </video>
              ) : item ? (
                <button
                  aria-label={zoomed ? t("profile.gallery.zoomOut") : t("profile.gallery.zoomIn")}
                  aria-pressed={zoomed}
                  className={cn(
                    "outline-none",
                    zoomed ? "cursor-zoom-out" : "flex max-h-full max-w-full cursor-zoom-in",
                  )}
                  onClick={() => setZoomed((value) => !value)}
                  type="button"
                >
                  <img
                    alt={item.title ?? ""}
                    className={cn(
                      "rounded-lg",
                      zoomed ? "max-w-none" : "max-h-full max-w-full object-contain",
                    )}
                    src={item.mediaUrl}
                  />
                </button>
              ) : null}
            </div>

            {canNavigate ? (
              <button
                aria-label={t("profile.gallery.next")}
                className="absolute inset-e-2 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white outline-2 outline-transparent transition-colors hover:bg-white/20 focus-visible:outline-white sm:inset-e-4"
                onClick={() => go(1)}
                type="button"
              >
                <Icon icon={ArrowRight01Icon} />
              </button>
            ) : null}
          </div>

          {item && (item.title || item.description || service) ? (
            <div className="shrink-0 space-y-1.5 p-4 text-white sm:px-6">
              {item.title ? <p className="font-medium">{item.title}</p> : null}
              {service ? (
                <span className="inline-flex w-fit rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white">
                  {service}
                </span>
              ) : null}
              {item.description ? (
                <p className="max-w-prose text-sm leading-6 text-white/80">{item.description}</p>
              ) : null}
            </div>
          ) : null}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
