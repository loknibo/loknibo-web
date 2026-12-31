import { useState } from "react";

import { useTranslation } from "react-i18next";

import { MediaViewer, type MediaViewerItem } from "@/components/common/media-viewer";

import { SectionHeading } from "../../marketing/components/page-primitives";
import { SeekerLink } from "../../seeker/components/seeker-link";
import { useWorkHighlightsQuery } from "../../seeker/hooks/use-seeker-discovery";
import type { WorkHighlight } from "../../seeker/types";

// Published provider work, attributed to the provider. Omitted entirely when
// discovery is unavailable or there is nothing published yet.
export function WorkSection() {
  const { t } = useTranslation(["home", "seeker"]);
  const { data } = useWorkHighlightsQuery();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return null;
  }

  const serviceName = (item: WorkHighlight) =>
    item.serviceSlug
      ? t(`seeker:services.items.${item.serviceSlug}`, { defaultValue: item.serviceSlug })
      : null;

  const viewerItems: MediaViewerItem[] = data.map((item) => ({
    ...item,
    tag: serviceName(item),
    attribution: (
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {t("home:work.by", { name: item.providerName })}
        <SeekerLink
          className="font-medium text-white underline underline-offset-4"
          to={`/seeker/providers/${item.providerId}`}
        >
          {t("home:work.viewProfile")}
        </SeekerLink>
      </span>
    ),
  }));

  return (
    <section aria-labelledby="work-heading" className="section-y pt-0 sm:pt-0 lg:pt-0">
      <div className="site-container">
        <SectionHeading
          description={t("home:work.description")}
          id="work-heading"
          title={t("home:work.title")}
        />
        <ul className="mt-12 columns-2 gap-3 sm:gap-4 lg:columns-4">
          {data.map((item, index) => (
            <li className="mb-3 break-inside-avoid sm:mb-4" key={item.id}>
              <button
                aria-label={t("home:work.viewItem", {
                  title: item.title ?? serviceName(item) ?? "",
                  name: item.providerName,
                })}
                className="group relative block w-full overflow-hidden rounded-2xl bg-muted text-start outline-none ring-1 ring-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => setActiveIndex(index)}
                type="button"
              >
                <span className="photo-frame photo-zoom block">
                  <img alt="" className="h-auto" loading="lazy" src={item.thumbnailUrl} />
                </span>
                <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-linear-to-t from-black/75 via-black/35 to-transparent p-3 pt-10 sm:p-4 sm:pt-12">
                  {item.title ? (
                    <span className="line-clamp-2 text-sm font-medium text-white">
                      {item.title}
                    </span>
                  ) : null}
                  <span className="text-xs text-white/80">
                    {t("home:work.by", { name: item.providerName })}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <MediaViewer activeIndex={activeIndex} items={viewerItems} onIndexChange={setActiveIndex} />
    </section>
  );
}
