import type { CSSProperties } from "react";

import {
  ArrowRight01Icon,
  Image02Icon,
  Layers01Icon,
  Location01Icon,
  MoneyReceive02Icon,
} from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { Photo } from "@/components/common/photo";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

import { FaqSection } from "./components/faq-section";
import { NumberedSteps } from "./components/numbered-steps";
import { FinalCta, SectionHeading } from "./components/page-primitives";
import { Reveal } from "./components/reveal";
import { publicCategorySlugs } from "./components/service-category-card";

const benefits = [
  { key: "services", icon: Layers01Icon },
  { key: "pricing", icon: MoneyReceive02Icon },
  { key: "work", icon: Image02Icon },
  { key: "areas", icon: Location01Icon },
] as const;
const stepKeys = ["account", "mode", "areas", "services", "work"] as const;
const faqKeys = ["who", "join", "both", "update", "guarantee"] as const;

function delay(ms: number): CSSProperties {
  return { "--rise-delay": `${ms}ms` } as CSSProperties;
}

export function ForProfessionalsPage() {
  const { t } = useTranslation(["marketing", "seeker"]);

  return (
    <>
      <section aria-labelledby="professionals-heading" className="overflow-hidden">
        <div className="site-container grid gap-12 pt-10 pb-16 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:pb-24">
          <div>
            <h1
              className="rise-in text-page-title max-w-[14ch] text-balance"
              id="professionals-heading"
            >
              {t("professionals.heroTitle")}
            </h1>
            <p
              className="rise-in mt-6 max-w-xl text-lead text-pretty text-muted-foreground"
              style={delay(80)}
            >
              {t("professionals.heroDescription")}
            </p>
            <div className="rise-in mt-9 flex flex-col gap-3 sm:flex-row" style={delay(160)}>
              <LocalizedLink className={buttonVariants({ size: "lg" })} to="/auth/register">
                {t("common.startOffering")}
                <Icon
                  aria-hidden="true"
                  className="rtl:rotate-180"
                  data-icon="inline-end"
                  icon={ArrowRight01Icon}
                />
              </LocalizedLink>
              <LocalizedLink
                className={buttonVariants({ size: "lg", variant: "outline" })}
                to="/how-it-works"
              >
                {t("common.learnHow")}
              </LocalizedLink>
            </div>
          </div>
          <div className="photo-frame photo-reveal aspect-[4/3] rounded-3xl" style={delay(120)}>
            <Photo
              className="object-[50%_30%]"
              name="craftsman-apron"
              priority
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 100vw"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="benefits-heading" className="section-y border-t border-border">
        <div className="site-container">
          <SectionHeading id="benefits-heading" title={t("professionals.benefitsTitle")} />
          <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => (
              <li key={benefit.key}>
                <Reveal>
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand-primary">
                    <Icon aria-hidden="true" className="size-5" icon={benefit.icon} />
                  </span>
                  <h3 className="mt-5 text-card-title">
                    {t(`professionals.benefits.${benefit.key}.title`)}
                  </h3>
                  <p className="mt-2 leading-7 text-muted-foreground">
                    {t(`professionals.benefits.${benefit.key}.description`)}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="showcase-heading" className="section-y bg-muted/45">
        <div className="site-container grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="photo-frame row-span-2 rounded-2xl">
              <Photo decorative name="electrician-wiring" sizes="(min-width: 1024px) 300px, 50vw" />
            </div>
            <div className="photo-frame aspect-[4/3] rounded-2xl">
              <Photo decorative name="hand-plane" sizes="(min-width: 1024px) 300px, 50vw" />
            </div>
            <div className="photo-frame aspect-[4/3] rounded-2xl">
              <Photo decorative name="paint-roller" sizes="(min-width: 1024px) 300px, 50vw" />
            </div>
          </div>
          <div>
            <h2 className="text-section-title max-w-[14ch] text-balance" id="showcase-heading">
              {t("professionals.showcaseTitle")}
            </h2>
            <p className="mt-4 max-w-md text-lead text-pretty text-muted-foreground">
              {t("professionals.showcaseDescription")}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="section-y">
        <div className="site-container grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading id="steps-heading" title={t("professionals.gettingStartedTitle")} />
          </div>
          <NumberedSteps
            steps={stepKeys.map((key) => ({
              id: key,
              title: t(`professionals.gettingStarted.${key}`),
            }))}
          />
        </div>
      </section>

      <section aria-labelledby="who-heading" className="section-y border-t border-border">
        <div className="site-container flex flex-col items-center text-center">
          <h2 className="text-section-title max-w-[18ch] text-balance" id="who-heading">
            {t("professionals.whoTitle")}
          </h2>
          <p className="mt-4 max-w-md text-lead text-pretty text-muted-foreground">
            {t("professionals.whoDescription")}
          </p>
          <ul className="mt-8 flex max-w-2xl flex-wrap justify-center gap-2">
            {publicCategorySlugs.map((slug) => (
              <li
                className="rounded-full bg-card px-4 py-2 font-medium text-sm ring-1 ring-foreground/10"
                key={slug}
              >
                {t(`seeker:categories.items.${slug}`)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FaqSection
        items={faqKeys.map((key) => ({
          id: key,
          question: t(`professionals.faq.${key}.question`),
          answer: t(`professionals.faq.${key}.answer`),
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
