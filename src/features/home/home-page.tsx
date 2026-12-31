import { useTranslation } from "react-i18next";

import { FaqSection } from "../marketing/components/faq-section";
import { FinalCta } from "../marketing/components/page-primitives";

import { HeroSection } from "./components/hero-section";
import { HowItWorksSection } from "./components/how-it-works-section";
import { ProfessionalsSection } from "./components/professionals-section";
import { ProviderCtaSection } from "./components/provider-cta-section";
import { ServicesSection } from "./components/services-section";
import { WhySection } from "./components/why-section";
import { WorkSection } from "./components/work-section";

const faqKeys = [
  "what",
  "find",
  "pricing",
  "multiple",
  "categories",
  "account",
  "becomeProvider",
  "work",
  "signup",
] as const;

export function HomePage() {
  const { t } = useTranslation("home");

  return (
    <>
      <HeroSection />
      <ServicesSection />
      <HowItWorksSection />
      <ProfessionalsSection />
      <WorkSection />
      <WhySection />
      <ProviderCtaSection />
      <FaqSection
        items={faqKeys.map((key) => ({
          id: key,
          question: t(`faq.items.${key}.question`),
          answer: t(`faq.items.${key}.answer`),
        }))}
        title={t("faq.title")}
      />
      <FinalCta
        description={t("closing.description")}
        primaryLabel={t("closing.action")}
        primaryTo="/discover"
        title={t("closing.title")}
      />
    </>
  );
}
