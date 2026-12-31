import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Photo } from "@/components/common/photo";
import { Icon } from "@/components/ui/icon";
import { categoryPhotos } from "@/lib/photography";

import { iconForCategory } from "../../seeker/components/category-icon";
import { SeekerLink } from "../../seeker/components/seeker-link";

// The catalog categories presented on public pages, in display order. Names
// resolve from `seeker:categories.items.<slug>`.
export const publicCategorySlugs = [
  "electrical",
  "plumbing",
  "cleaning",
  "painting",
  "ac-cooling",
  "appliance-repair",
  "carpentry",
] as const;

export type PublicCategorySlug = (typeof publicCategorySlugs)[number];

// A category tile linking into seeker discovery. Categories without an approved
// photo show their icon on a soft brand panel instead of an unrelated image.
export function ServiceCategoryCard({ slug }: { slug: PublicCategorySlug }) {
  const { t } = useTranslation(["home", "seeker"]);
  const photo = categoryPhotos[slug];

  return (
    <SeekerLink
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 outline-none transition-shadow duration-200 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring"
      to={`/seeker/categories/${slug}`}
    >
      <div className="photo-frame photo-zoom aspect-[4/3]">
        {photo ? (
          <Photo
            decorative
            name={photo}
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
          />
        ) : (
          <span className="grid size-full place-items-center bg-brand-soft text-brand-primary">
            <Icon aria-hidden="true" className="size-10" icon={iconForCategory(slug)} />
          </span>
        )}
      </div>
      <div className="flex flex-1 items-start justify-between gap-3 p-4 sm:p-5">
        <div>
          <h3 className="text-card-title">{t(`seeker:categories.items.${slug}`)}</h3>
          <p className="mt-1.5 hidden text-sm leading-6 text-muted-foreground sm:block">
            {t(`home:services.items.${slug}`)}
          </p>
        </div>
        <Icon
          aria-hidden="true"
          className="mt-1 hidden size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 sm:block rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
          icon={ArrowRight01Icon}
        />
      </div>
    </SeekerLink>
  );
}
