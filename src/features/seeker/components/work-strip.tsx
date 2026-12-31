import { useTranslation } from "react-i18next";

import { useWorkHighlightsQuery } from "../hooks/use-seeker-discovery";
import type { WorkHighlight } from "../types";

import { SeekerLink } from "./seeker-link";

// Recently published provider work, each item linking to the provider who did
// it. Scrolls horizontally on small screens. Hidden while loading, on error, or
// when nothing is published, so the workspace never shows an empty shelf.
export function WorkStrip() {
  const { t } = useTranslation("seeker");
  const { data } = useWorkHighlightsQuery();

  if (!data || data.length === 0) {
    return null;
  }

  const label = (item: WorkHighlight) =>
    item.title ??
    (item.serviceSlug
      ? t(`services.items.${item.serviceSlug}`, { defaultValue: item.serviceSlug })
      : t("profile.gallery.photoLabel"));

  return (
    <section aria-labelledby="work-heading" className="mt-14">
      <h2 className="text-app-section mb-5" id="work-heading">
        {t("home.workTitle")}
      </h2>
      <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {data.slice(0, 8).map((item) => (
          <li className="w-56 shrink-0 snap-start sm:w-auto" key={item.id}>
            <SeekerLink
              className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
              to={`/seeker/providers/${item.providerId}`}
            >
              <span className="photo-frame photo-zoom block aspect-[4/3] rounded-2xl">
                <img alt="" decoding="async" loading="lazy" src={item.thumbnailUrl} />
              </span>
              <span className="mt-2.5 block truncate text-sm font-medium">{label(item)}</span>
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                {t("home.workBy", { name: item.providerName })}
              </span>
            </SeekerLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
