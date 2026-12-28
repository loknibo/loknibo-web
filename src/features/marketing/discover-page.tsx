import {
  BriefcaseBusinessIcon,
  DeliveryTruck01Icon,
  Hammer01Icon,
  Home01Icon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";

import { FaqList } from "./components/faq-list";
import { LocationPreview } from "./components/location-preview";
import { MarketingSearch } from "./components/marketing-search";
import { FinalCta, MarketingHeading, SectionHeading } from "./components/page-primitives";
import { Reveal } from "./components/reveal";

const categories = [
  ["home", "Home maintenance", Home01Icon],
  ["electrical", "Electrical services", Wrench01Icon],
  ["plumbing", "Plumbing", Wrench01Icon],
  ["ac", "AC repair", Wrench01Icon],
  ["painting", "Painting", Hammer01Icon],
  ["carpentry", "Carpentry", Hammer01Icon],
  ["moving", "Moving and shifting", DeliveryTruck01Icon],
  ["technology", "Technology support", BriefcaseBusinessIcon],
] as const;

const popularSearches = [
  ["electrician", "electrician"],
  ["plumbing", "plumbing"],
  ["ac", "AC repair"],
  ["cleaning", "home cleaning"],
  ["painting", "painting"],
] as const;

export function DiscoverPage() {
  const { t } = useTranslation("marketing");
  const faqs = t("discover.faq", { returnObjects: true });
  const evaluateItems = ["service", "experience", "portfolio", "context"] as const;

  return (
    <>
      <section className="site-container py-14 sm:py-20 lg:py-28">
        <MarketingHeading
          align="center"
          description={t("discover.heroDescription")}
          title={t("discover.heroTitle")}
        />
        <Reveal className="mx-auto mt-10 max-w-5xl">
          <MarketingSearch />
        </Reveal>
      </section>

      <section className="border-y border-border py-16 sm:py-24">
        <div className="site-container">
          <SectionHeading
            description={t("discover.categoriesDescription")}
            title={t("discover.categoriesTitle")}
          />
          <Reveal className="mt-12 grid border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(([key, query, icon]) => (
              <LocalizedLink
                className="group min-h-56 border-r border-b border-border p-6 transition-colors hover:bg-card"
                key={key}
                to={`/workers?service=${encodeURIComponent(query)}`}
              >
                <HugeiconsIcon
                  aria-hidden="true"
                  className="size-7 text-primary transition-transform duration-200 group-hover:-translate-y-0.5"
                  icon={icon}
                />
                <h3 className="mt-12 text-lg font-medium">{t(`categories.${key}.title`)}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {t(`categories.${key}.description`)}
                </p>
              </LocalizedLink>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="site-container py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <SectionHeading
            description={t("discover.popularDescription")}
            title={t("discover.popularTitle")}
          />
          <ul className="grid border-t border-border sm:grid-cols-2">
            {popularSearches.map(([key, query]) => (
              <li className="border-b border-border sm:odd:border-r sm:odd:pr-5" key={key}>
                <LocalizedLink
                  className="flex min-h-24 items-center justify-between gap-4 py-5 text-lg font-medium hover:text-primary"
                  to={`/workers?service=${encodeURIComponent(query)}`}
                >
                  {t(`discover.popular.${key}`)}
                  <span aria-hidden="true" className="text-muted-foreground">
                    ↗
                  </span>
                </LocalizedLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-border py-16 sm:py-24">
        <div className="site-container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <SectionHeading
            description={t("discover.evaluateDescription")}
            title={t("discover.evaluateTitle")}
          />
          <Reveal>
            <ol className="border-t border-border">
              {evaluateItems.map((key, index) => (
                <li
                  className="grid gap-5 border-b border-border py-6 sm:grid-cols-[3rem_1fr]"
                  key={key}
                >
                  <span className="text-sm font-medium text-primary">0{index + 1}</span>
                  <div>
                    <h3 className="text-lg font-medium">{t(`discover.evaluate.${key}.title`)}</h3>
                    <p className="mt-2 leading-7 text-muted-foreground">
                      {t(`discover.evaluate.${key}.description`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="site-container py-16 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <SectionHeading
            description={t("discover.locationDescription")}
            title={t("discover.locationTitle")}
          />
          <Reveal>
            <LocationPreview />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-border py-16 sm:py-24">
        <div className="site-container grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <SectionHeading title={t("common.faq")} />
          <FaqList items={faqs} />
        </div>
      </section>

      <FinalCta
        description={t("discover.locationDescription")}
        primaryLabel={t("common.exploreServices")}
        primaryTo="/workers"
        secondaryLabel={t("common.joinAsProfessional")}
        secondaryTo="/auth/register"
        title={t("common.startHere")}
      />
    </>
  );
}
