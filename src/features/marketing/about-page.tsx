import { Location01Icon, Search01Icon, UserSwitchIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { FinalCta, MarketingHeading, SectionHeading } from "./components/page-primitives";
import { Reveal } from "./components/reveal";

const principles = [
  ["clarity", Search01Icon],
  ["local", Location01Icon],
  ["choice", UserSwitchIcon],
] as const;

export function AboutPage() {
  const { t } = useTranslation("marketing");
  const story = t("about.story", { returnObjects: true });

  return (
    <>
      <section className="site-container py-14 sm:py-20 lg:py-28">
        <MarketingHeading
          align="center"
          description={t("about.heroDescription")}
          title={t("about.heroTitle")}
        />
      </section>

      <section className="border-y border-border py-16 sm:py-24">
        <div className="site-container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <SectionHeading title={t("about.storyTitle")} />
          <Reveal>
            <div className="grid gap-8 text-lg leading-8 text-muted-foreground">
              {story.map((paragraph) => (
                <p className="first:text-2xl first:leading-9 first:text-foreground" key={paragraph}>
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="site-container py-16 sm:py-24">
        <ul className="grid border-t border-l border-border md:grid-cols-3">
          {principles.map(([key, icon]) => (
            <li className="min-h-64 border-r border-b border-border p-7" key={key}>
              <HugeiconsIcon aria-hidden="true" className="size-7 text-primary" icon={icon} />
              <h2 className="mt-12 text-xl font-medium">{t(`about.principles.${key}.title`)}</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                {t(`about.principles.${key}.description`)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <FinalCta
        description={t("about.finalDescription")}
        primaryLabel={t("common.exploreServices")}
        primaryTo="/discover"
        secondaryLabel={t("common.joinAsProfessional")}
        secondaryTo="/auth/register"
        title={t("about.finalTitle")}
      />
    </>
  );
}
