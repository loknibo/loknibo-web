import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Photo } from "@/components/common/photo";
import { SeeAllLink } from "@/components/common/see-all-link";
import { Icon } from "@/components/ui/icon";
import { categoryPhotos } from "@/lib/photography";

import { SectionHeading } from "../../marketing/components/page-primitives";
import { Reveal } from "../../marketing/components/reveal";
import { iconForCategory } from "../../seeker/components/category-icon";
import { SeekerLink } from "../../seeker/components/seeker-link";

const featuredCategories = ["electrical", "plumbing", "cleaning", "painting"] as const;
const moreCategories = ["ac-cooling", "appliance-repair", "carpentry"] as const;

export function ServicesSection() {
  const { t } = useTranslation(["home", "seeker"]);

  return (
    <section aria-labelledby="services-heading" className="section-y" id="services">
      <div className="site-container">
        <SectionHeading
          action={<SeeAllLink to="/discover">{t("home:services.exploreAll")}</SeeAllLink>}
          description={t("home:services.description")}
          id="services-heading"
          title={t("home:services.title")}
        />

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-4 lg:grid-cols-4">
          {featuredCategories.map((slug) => {
            const photo = categoryPhotos[slug];
            return (
              <li className="min-w-0" key={slug}>
                <Reveal className="h-full">
                  <SeekerLink
                    className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 outline-none transition-shadow duration-200 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring"
                    to={`/seeker/categories/${slug}`}
                  >
                    <div className="photo-frame photo-zoom aspect-[4/3]">
                      {photo ? (
                        <Photo
                          decorative
                          name={photo}
                          sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                        />
                      ) : null}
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
                        className="mt-1 hidden size-5 shrink-0 sm:block text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                        icon={ArrowRight01Icon}
                      />
                    </div>
                  </SeekerLink>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <div className="mt-10">
          <h3 className="text-sm font-medium text-muted-foreground">
            {t("home:services.moreTitle")}
          </h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {moreCategories.map((slug) => (
              <li className="min-w-0" key={slug}>
                <SeekerLink
                  className="group flex items-center gap-4 rounded-2xl p-3 pe-4 ring-1 ring-foreground/10 outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
                  to={`/seeker/categories/${slug}`}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-primary">
                    <Icon aria-hidden="true" className="size-5" icon={iconForCategory(slug)} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">
                      {t(`seeker:categories.items.${slug}`)}
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {t(`home:services.items.${slug}`)}
                    </span>
                  </span>
                  <Icon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180"
                    icon={ArrowRight01Icon}
                  />
                </SeekerLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
