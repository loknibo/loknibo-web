import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { Photo } from "@/components/common/photo";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

import { FaqSection } from "./components/faq-section";
import { MarketingSearch } from "./components/marketing-search";
import { NumberedSteps } from "./components/numbered-steps";
import { FinalCta, MarketingHeading, SectionHeading } from "./components/page-primitives";
import { Reveal } from "./components/reveal";
import { publicCategorySlugs, ServiceCategoryCard } from "./components/service-category-card";

const evaluateKeys = ["service", "price", "work", "context"] as const;
const faqKeys = ["browse", "specific", "account", "coverage"] as const;

export function DiscoverPage() {
  const { t } = useTranslation("marketing");

  return (
    <>
      <section aria-labelledby="discover-heading" className="site-container pt-12 pb-16 sm:pt-20">
        <MarketingHeading
          align="center"
          description={t("discover.heroDescription")}
          id="discover-heading"
          title={t("discover.heroTitle")}
        />
        <div className="rise-in mx-auto mt-10 max-w-3xl">
          <MarketingSearch />
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="section-y pt-8 sm:pt-8 lg:pt-8">
        <div className="site-container">
          <SectionHeading
            description={t("discover.categoriesDescription")}
            id="categories-heading"
            title={t("discover.categoriesTitle")}
          />
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {publicCategorySlugs.map((slug) => (
              <li className="min-w-0" key={slug}>
                <Reveal className="h-full">
                  <ServiceCategoryCard slug={slug} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="evaluate-heading" className="section-y bg-muted/45">
        <div className="site-container grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              description={t("discover.evaluateDescription")}
              id="evaluate-heading"
              title={t("discover.evaluateTitle")}
            />
          </div>
          <NumberedSteps
            steps={evaluateKeys.map((key) => ({
              id: key,
              title: t(`discover.evaluate.${key}.title`),
              description: t(`discover.evaluate.${key}.description`),
            }))}
          />
        </div>
      </section>

      <section aria-labelledby="request-heading" className="section-y">
        <div className="site-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="photo-frame aspect-[4/3] rounded-3xl">
            <Photo name="tool-wall" sizes="(min-width: 1024px) 600px, 100vw" />
          </div>
          <div>
            <h2 className="text-section-title max-w-[16ch] text-balance" id="request-heading">
              {t("discover.requestTitle")}
            </h2>
            <p className="mt-4 max-w-md text-lead text-pretty text-muted-foreground">
              {t("discover.requestDescription")}
            </p>
            <LocalizedLink
              className={`${buttonVariants({ size: "lg" })} mt-8`}
              to="/seeker/requests/new"
            >
              {t("discover.requestAction")}
              <Icon
                aria-hidden="true"
                className="rtl:rotate-180"
                data-icon="inline-end"
                icon={ArrowRight01Icon}
              />
            </LocalizedLink>
          </div>
        </div>
      </section>

      <FaqSection
        items={faqKeys.map((key) => ({
          id: key,
          question: t(`discover.faq.${key}.question`),
          answer: t(`discover.faq.${key}.answer`),
        }))}
        title={t("common.faq")}
      />

      <FinalCta
        description={t("professionals.finalDescription")}
        primaryLabel={t("common.startOffering")}
        primaryTo="/auth/register"
        secondaryLabel={t("common.learnHow")}
        secondaryTo="/how-it-works"
        title={t("professionals.finalTitle")}
      />
    </>
  );
}
