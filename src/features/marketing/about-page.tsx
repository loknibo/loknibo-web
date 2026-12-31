import type { CSSProperties } from "react";

import { Location01Icon, Search01Icon, UserCheck01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Photo } from "@/components/common/photo";
import { Icon } from "@/components/ui/icon";

import { FinalCta, MarketingHeading, SectionHeading } from "./components/page-primitives";
import { Reveal } from "./components/reveal";

const storyKeys = ["problem", "approach", "goal"] as const;
const principles = [
  { key: "clarity", icon: Search01Icon },
  { key: "local", icon: Location01Icon },
  { key: "choice", icon: UserCheck01Icon },
] as const;

export function AboutPage() {
  const { t } = useTranslation("marketing");

  return (
    <>
      <section aria-labelledby="about-heading" className="site-container pt-12 sm:pt-20">
        <MarketingHeading
          align="center"
          description={t("about.heroDescription")}
          id="about-heading"
          title={t("about.heroTitle")}
        />
        <div
          className="photo-frame photo-reveal mt-12 aspect-[16/10] rounded-3xl sm:mt-16 sm:aspect-[21/9]"
          style={{ "--rise-delay": "160ms" } as CSSProperties}
        >
          <Photo
            className="object-[50%_40%]"
            name="street-tailor"
            priority
            sizes="(min-width: 1280px) 1216px, 100vw"
          />
        </div>
      </section>

      <section aria-labelledby="story-heading" className="section-y">
        <div className="site-container grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <h2 className="text-section-title max-w-[14ch] text-balance" id="story-heading">
            {t("about.storyTitle")}
          </h2>
          <Reveal>
            <div className="grid gap-6 text-lead text-muted-foreground">
              {storyKeys.map((key) => (
                <p
                  className="text-pretty first:text-2xl first:leading-snug first:text-foreground"
                  key={key}
                >
                  {t(`about.story.${key}`)}
                </p>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="principles-heading" className="section-y bg-muted/45">
        <div className="site-container">
          <SectionHeading id="principles-heading" title={t("about.principlesTitle")} />
          <ul className="mt-12 grid gap-x-8 gap-y-10 md:grid-cols-3">
            {principles.map((principle) => (
              <li key={principle.key}>
                <Reveal>
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand-primary">
                    <Icon aria-hidden="true" className="size-5" icon={principle.icon} />
                  </span>
                  <h3 className="mt-5 text-card-title">
                    {t(`about.principles.${principle.key}.title`)}
                  </h3>
                  <p className="mt-2 leading-7 text-muted-foreground">
                    {t(`about.principles.${principle.key}.description`)}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta
        description={t("about.finalDescription")}
        primaryLabel={t("common.exploreServices")}
        primaryTo="/discover"
        secondaryLabel={t("common.startOffering")}
        secondaryTo="/for-professionals"
        title={t("about.finalTitle")}
      />
    </>
  );
}
