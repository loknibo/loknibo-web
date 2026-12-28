import {
  ArrowRight01Icon,
  BriefcaseBusinessIcon,
  CircleCheckIcon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";

import { FaqList } from "./components/faq-list";
import { FinalCta, MarketingHeading, SectionHeading } from "./components/page-primitives";
import { ProfessionalProfilePreview } from "./components/professional-profile-preview";
import { Reveal } from "./components/reveal";

const benefits = [
  ["presence", BriefcaseBusinessIcon],
  ["experience", CircleCheckIcon],
  ["discovery", Location01Icon],
] as const;

export function ForProfessionalsPage() {
  const { t } = useTranslation("marketing");
  const steps = t("professionals.gettingStarted", { returnObjects: true });
  const faqs = t("professionals.faq", { returnObjects: true });

  return (
    <>
      <section className="site-container py-14 sm:py-20 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          <div>
            <MarketingHeading
              description={t("professionals.heroDescription")}
              title={t("professionals.heroTitle")}
            />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LocalizedLink className={buttonVariants({ size: "lg" })} to="/auth/register">
                {t("common.joinAsProfessional")}
                <HugeiconsIcon aria-hidden="true" data-icon="inline-end" icon={ArrowRight01Icon} />
              </LocalizedLink>
              <LocalizedLink
                className={buttonVariants({ size: "lg", variant: "outline" })}
                to="/how-it-works"
              >
                {t("common.learnHow")}
              </LocalizedLink>
            </div>
          </div>
          <Reveal>
            <ProfessionalProfilePreview />
          </Reveal>
        </div>
      </section>

      <section className="border-y border-border py-16 sm:py-24">
        <div className="site-container">
          <SectionHeading title={t("professionals.benefitsTitle")} />
          <ul className="mt-12 grid border-t border-l border-border md:grid-cols-3">
            {benefits.map(([key, icon]) => (
              <li className="min-h-64 border-r border-b border-border p-7" key={key}>
                <HugeiconsIcon aria-hidden="true" className="size-7 text-primary" icon={icon} />
                <h3 className="mt-12 text-xl font-medium">
                  {t(`professionals.benefits.${key}.title`)}
                </h3>
                <p className="mt-3 leading-7 text-muted-foreground">
                  {t(`professionals.benefits.${key}.description`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="site-container py-16 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <SectionHeading
            description={t("professionals.profileDescription")}
            title={t("professionals.profileTitle")}
          />
          <Reveal>
            <ProfessionalProfilePreview />
          </Reveal>
        </div>
      </section>

      <section className="border-y border-border py-16 sm:py-24">
        <div className="site-container grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <SectionHeading title={t("professionals.gettingStartedTitle")} />
          <ol className="border-t border-border">
            {steps.map((step, index) => (
              <li
                className="grid gap-4 border-b border-border py-5 sm:grid-cols-[2.5rem_1fr]"
                key={step}
              >
                <span className="text-sm font-medium text-primary">0{index + 1}</span>
                <p className="leading-7">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="site-container py-16 sm:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <SectionHeading
            description={t("professionals.whoDescription")}
            title={t("professionals.whoTitle")}
          />
        </div>
      </section>

      <section className="border-t border-border py-16 sm:py-24">
        <div className="site-container grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <SectionHeading title={t("common.faq")} />
          <FaqList items={faqs} />
        </div>
      </section>

      <FinalCta
        description={t("professionals.finalDescription")}
        primaryLabel={t("common.joinLoknibo")}
        primaryTo="/auth/register"
        secondaryLabel={t("common.learnHow")}
        secondaryTo="/how-it-works"
        title={t("professionals.finalTitle")}
      />
    </>
  );
}
