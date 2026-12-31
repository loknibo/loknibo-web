import type { CSSProperties } from "react";

import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { Photo } from "@/components/common/photo";

import { MarketingSearch } from "../../marketing/components/marketing-search";

function delay(ms: number): CSSProperties {
  return { "--rise-delay": `${ms}ms` } as CSSProperties;
}

export function HeroSection() {
  const { t } = useTranslation("home");

  return (
    <section aria-labelledby="hero-heading" className="overflow-hidden">
      <div className="site-container grid gap-12 pt-8 pb-4 sm:pt-12 sm:pb-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14 lg:pt-14 lg:pb-10">
        <div className="min-w-0">
          <h1 className="rise-in text-display max-w-[14ch] text-balance" id="hero-heading">
            {t("hero.title")}
          </h1>
          <p
            className="rise-in mt-6 max-w-xl text-lead text-pretty text-muted-foreground"
            style={delay(80)}
          >
            {t("hero.description")}
          </p>
          <div className="rise-in mt-9 max-w-2xl" style={delay(160)}>
            <MarketingSearch />
          </div>
          <p className="rise-in mt-5 text-sm text-muted-foreground" style={delay(220)}>
            {t("hero.providerPrompt")}{" "}
            <LocalizedLink
              className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
              to="/for-professionals"
            >
              {t("hero.providerLink")}
            </LocalizedLink>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div
            className="photo-frame photo-reveal col-span-2 aspect-[16/10] rounded-3xl"
            style={delay(120)}
          >
            <Photo
              className="object-[50%_35%]"
              name="electrician-outlet"
              priority
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 42vw, 100vw"
            />
          </div>
          <div className="photo-frame photo-reveal aspect-[4/3] rounded-2xl" style={delay(220)}>
            <Photo
              name="carpenter-hands"
              sizes="(min-width: 1280px) 280px, (min-width: 1024px) 21vw, 50vw"
            />
          </div>
          <div className="photo-frame photo-reveal aspect-[4/3] rounded-2xl" style={delay(300)}>
            <Photo
              name="craftsman-apron"
              sizes="(min-width: 1280px) 280px, (min-width: 1024px) 21vw, 50vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
