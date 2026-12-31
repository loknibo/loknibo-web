import { useState } from "react";

import { PlayIcon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { MediaViewer } from "@/components/common/media-viewer";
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

      <MediaViewer
        activeIndex={activeIndex}
        items={visible.map((item) => ({ ...item, tag: serviceName(item) }))}
        onIndexChange={setActiveIndex}
      />
    </section>
  );
}
