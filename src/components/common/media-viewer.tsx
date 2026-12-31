import { type KeyboardEvent, type ReactNode, useState } from "react";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  ZoomInAreaIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";

export type MediaViewerItem = {
  id: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  thumbnailUrl: string;
  title: string | null;
  description?: string | null;
  tag?: string | null;
  attribution?: ReactNode;
};

const viewerControlClass =
  "grid place-items-center rounded-full bg-white/10 text-white outline-2 outline-transparent transition-colors hover:bg-white/20 focus-visible:outline-white";

// Full-screen viewer for photos and videos (provider portfolios, the public work
// gallery). Videos render only for the active item, so nothing is downloaded
// until the viewer opens on it. Arrow keys move between items.
export function MediaViewer({
  items,
  activeIndex,
  onIndexChange,
}: {
  items: MediaViewerItem[];
  activeIndex: number | null;
  onIndexChange: (index: number | null) => void;
}) {
  const { t } = useTranslation("common");
  const [zoomed, setZoomed] = useState(false);

  const open = activeIndex !== null;
  const item = open ? items[activeIndex] : undefined;
  const canNavigate = items.length > 1;

  const go = (delta: number) => {
    if (activeIndex === null || items.length === 0) {
      return;
    }
    setZoomed(false);
    onIndexChange((activeIndex + delta + items.length) % items.length);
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

  const zoomLabel = zoomed ? t("mediaViewer.zoomOut") : t("mediaViewer.zoomIn");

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
            {t("mediaViewer.title")}
          </DialogPrimitive.Title>

          <div className="flex shrink-0 items-center justify-between gap-3 p-4 text-white">
            <span className="text-sm tabular-nums text-white/80">
              {activeIndex !== null
                ? t("mediaViewer.counter", { current: activeIndex + 1, total: items.length })
                : null}
            </span>
            <div className="flex items-center gap-2">
              {item?.mediaType === "image" ? (
                <button
                  aria-label={zoomLabel}
                  aria-pressed={zoomed}
                  className={cn(viewerControlClass, "size-10")}
                  onClick={() => setZoomed((value) => !value)}
                  type="button"
                >
                  <Icon className="size-5" icon={ZoomInAreaIcon} />
                </button>
              ) : null}
              <DialogPrimitive.Close
                aria-label={t("mediaViewer.close")}
                className={cn(viewerControlClass, "size-10")}
              >
                <Icon className="size-5" icon={Cancel01Icon} />
              </DialogPrimitive.Close>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4">
            {canNavigate ? (
              <button
                aria-label={t("mediaViewer.previous")}
                className={cn(viewerControlClass, "absolute inset-s-2 z-10 size-11 sm:inset-s-4")}
                onClick={() => go(-1)}
                type="button"
              >
                <Icon className="rtl:rotate-180" icon={ArrowLeft01Icon} />
              </button>
            ) : null}

            <div
              className={cn(
                "flex h-full w-full items-center justify-center",
                zoomed && "overflow-auto",
              )}
            >
              {item?.mediaType === "video" ? (
                <video
                  autoPlay
                  className="max-h-full max-w-full rounded-lg"
                  controls
                  key={item.id}
                  playsInline
                  poster={item.thumbnailUrl}
                  src={item.mediaUrl}
                >
                  <track kind="captions" />
                </video>
              ) : item ? (
                <button
                  aria-label={zoomLabel}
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
                aria-label={t("mediaViewer.next")}
                className={cn(viewerControlClass, "absolute inset-e-2 z-10 size-11 sm:inset-e-4")}
                onClick={() => go(1)}
                type="button"
              >
                <Icon className="rtl:rotate-180" icon={ArrowRight01Icon} />
              </button>
            ) : null}
          </div>

          {item && (item.title || item.description || item.tag || item.attribution) ? (
            <div className="shrink-0 space-y-1.5 p-4 text-white sm:px-6">
              {item.title ? <p className="font-medium">{item.title}</p> : null}
              {item.tag ? (
                <span className="inline-flex w-fit rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white">
                  {item.tag}
                </span>
              ) : null}
              {item.description ? (
                <p className="max-w-prose text-sm leading-6 text-white/80">{item.description}</p>
              ) : null}
              {item.attribution ? (
                <div className="text-sm text-white/80">{item.attribution}</div>
              ) : null}
            </div>
          ) : null}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
