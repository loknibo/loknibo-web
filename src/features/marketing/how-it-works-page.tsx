import { useTranslation } from "react-i18next";

import { FaqList } from "./components/faq-list";
import { FinalCta, MarketingHeading, SectionHeading } from "./components/page-primitives";
import { Reveal } from "./components/reveal";

export function HowItWorksPage() {
  const { t } = useTranslation("marketing");
  const faqs = t("how.faq", { returnObjects: true });
  const seekerSteps = t("how.steps.seeker", { returnObjects: true });
  const providerSteps = t("how.steps.provider", { returnObjects: true });

  return (
    <>
      <section className="site-container py-14 sm:py-20 lg:py-28">
        <MarketingHeading
          align="center"
          description={t("how.heroDescription")}
          title={t("how.heroTitle")}
        />
      </section>

      <section className="border-y border-border py-16 sm:py-24">
        <div className="site-container">
          <SectionHeading
            description={t("how.comparisonDescription")}
            title={t("how.comparisonTitle")}
          />
          <div className="mt-12 grid overflow-hidden rounded-2xl border border-border lg:grid-cols-2">
            <JourneyColumn eyebrow={t("how.seekers")} steps={seekerSteps} tone="neutral" />
            <JourneyColumn
              className="border-t border-border lg:border-t-0 lg:border-l"
              eyebrow={t("how.providers")}
              steps={providerSteps}
              tone="brand"
            />
          </div>
        </div>
      </section>

      <section className="site-container py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <SectionHeading title={t("common.faq")} />
          <FaqList items={faqs} />
        </div>
      </section>

      <FinalCta
        description={t("how.heroDescription")}
        primaryLabel={t("common.exploreServices")}
        primaryTo="/discover"
        secondaryLabel={t("common.joinAsProfessional")}
        secondaryTo="/auth/register"
        title={t("common.startHere")}
      />
    </>
  );
}

function JourneyColumn({
  className = "",
  eyebrow,
  steps,
  tone,
}: {
  className?: string;
  eyebrow: string;
  steps: { description: string; title: string }[];
  tone: "brand" | "neutral";
}) {
  return (
    <div className={`${tone === "brand" ? "bg-brand-soft" : "bg-card"} p-6 sm:p-10 ${className}`}>
      <h2 className="text-2xl font-semibold">{eyebrow}</h2>
      <ol className="mt-8 border-t border-border">
        {steps.map((step, index) => (
          <li className="border-b border-border" key={step.title}>
            <Reveal className="grid gap-4 py-6 sm:grid-cols-[2.5rem_1fr]">
              <span className="text-sm font-medium text-primary">0{index + 1}</span>
              <div>
                <h3 className="text-lg font-medium">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}
