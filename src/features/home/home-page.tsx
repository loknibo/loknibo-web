import { ClosingSection } from "./components/closing-section";
import { FaqSection } from "./components/faq-section";
import { HeroSection } from "./components/hero-section";
import { HowItWorksSection } from "./components/how-it-works-section";
import { ProfessionalsSection } from "./components/professionals-section";
import { ProviderCtaSection } from "./components/provider-cta-section";
import { ServicesSection } from "./components/services-section";
import { WhySection } from "./components/why-section";
import { WorkSection } from "./components/work-section";

export function HomePage() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <HowItWorksSection />
      <ProfessionalsSection />
      <WorkSection />
      <WhySection />
      <ProviderCtaSection />
      <FaqSection />
      <ClosingSection />
    </>
  );
}
