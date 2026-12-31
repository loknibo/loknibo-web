import { UserSwitchIcon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Photo } from "@/components/common/photo";
import { Icon } from "@/components/ui/icon";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import type { PhotoName } from "@/lib/photography";

import { FaqSection } from "./components/faq-section";
import { type NumberedStep, NumberedSteps } from "./components/numbered-steps";
import { FinalCta, MarketingHeading } from "./components/page-primitives";

const seekerStepKeys = ["account", "location", "find", "compare", "request", "done"] as const;
const providerStepKeys = [
  "account",
  "mode",
  "profile",
  "services",
  "areas",
  "work",
  "respond",
] as const;
const faqKeys = ["accounts", "location", "contact", "guarantee"] as const;

export function HowItWorksPage() {
  const { t } = useTranslation("marketing");

  const seekerSteps = seekerStepKeys.map((key) => ({
    id: key,
    title: t(`how.steps.seeker.${key}.title`),
    description: t(`how.steps.seeker.${key}.description`),
  }));
  const providerSteps = providerStepKeys.map((key) => ({
    id: key,
    title: t(`how.steps.provider.${key}.title`),
    description: t(`how.steps.provider.${key}.description`),
  }));

  return (
    <>
      <section aria-labelledby="how-heading" className="site-container pt-12 pb-12 sm:pt-20">
        <MarketingHeading
          align="center"
          description={t("how.heroDescription")}
          id="how-heading"
          title={t("how.heroTitle")}
        />
      </section>

      <section className="site-container pb-20 sm:pb-28">
        <Tabs className="gap-10" defaultValue="seeker">
          <TabsList aria-label={t("how.journeyLabel")} className="mx-auto" size="lg">
            <TabsTab value="seeker">{t("how.seekers")}</TabsTab>
            <TabsTab value="provider">{t("how.providers")}</TabsTab>
          </TabsList>
          <TabsPanel value="seeker">
            <Journey photo="electrician-outlet" steps={seekerSteps} title={t("how.seekerTitle")} />
          </TabsPanel>
          <TabsPanel value="provider">
            <Journey
              photo="woodworker-bench"
              steps={providerSteps}
              title={t("how.providerTitle")}
            />
          </TabsPanel>
        </Tabs>
      </section>

      <section aria-labelledby="account-heading" className="bg-muted/45 py-14 sm:py-16">
        <div className="site-container flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand-primary">
            <Icon aria-hidden="true" className="size-6" icon={UserSwitchIcon} />
          </span>
          <div>
            <h2
              className="text-2xl font-semibold tracking-tight [&:lang(bn)]:tracking-normal"
              id="account-heading"
            >
              {t("how.accountTitle")}
            </h2>
            <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
              {t("how.accountDescription")}
            </p>
          </div>
        </div>
      </section>

      <FaqSection
        items={faqKeys.map((key) => ({
          id: key,
          question: t(`how.faq.${key}.question`),
          answer: t(`how.faq.${key}.answer`),
        }))}
        title={t("common.faq")}
      />

      <FinalCta
        description={t("discover.heroDescription")}
        primaryLabel={t("common.exploreServices")}
        primaryTo="/discover"
        secondaryLabel={t("common.startOffering")}
        secondaryTo="/for-professionals"
        title={t("discover.heroTitle")}
      />
    </>
  );
}

function Journey({
  photo,
  steps,
  title,
}: {
  photo: PhotoName;
  steps: NumberedStep[];
  title: string;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h2 className="text-section-title text-balance">{title}</h2>
        <div className="photo-frame mt-8 hidden aspect-[4/3] rounded-3xl lg:block">
          <Photo name={photo} sizes="(min-width: 1280px) 500px, 40vw" />
        </div>
      </div>
      <NumberedSteps steps={steps} />
    </div>
  );
}
