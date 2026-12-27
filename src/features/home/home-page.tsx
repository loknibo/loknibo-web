import {
  ArrowRight01Icon,
  BriefcaseBusinessIcon,
  CircleCheckIcon,
  DeliveryTruck01Icon,
  Hammer01Icon,
  Home01Icon,
  Location01Icon,
  UserSwitchIcon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { AppShell } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";

import { ProductDemo } from "./components/product-demo";
import { ServiceScene } from "./components/service-scene";

const serviceCategories = [
  { key: "home", icon: Home01Icon },
  { key: "trades", icon: Wrench01Icon },
  { key: "construction", icon: Hammer01Icon },
  { key: "delivery", icon: DeliveryTruck01Icon },
] as const;

const steps = ["describe", "compare", "connect"] as const;

const benefits = [
  { key: "local", icon: Location01Icon },
  { key: "choices", icon: BriefcaseBusinessIcon },
  { key: "conversation", icon: UserSwitchIcon },
  { key: "flexibility", icon: CircleCheckIcon },
] as const;

export function HomePage() {
  return (
    <AppShell>
      <HeroSection />
      <ServicesSection />
      <HowItWorksSection />
      <AudiencesSection />
      <BenefitsSection />
      <ProductStorySection />
      <ClosingSection />
    </AppShell>
  );
}

function HeroSection() {
  const { t } = useTranslation("home");

  return (
    <section className="site-container py-10 sm:py-14 lg:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="max-w-3xl">
          <h1 className="max-w-[13ch] text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.98] font-semibold tracking-[-0.055em] text-balance [&:lang(bn)]:tracking-normal">
            {t("hero.title")}
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {t("hero.description")}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LocalizedLink className={buttonVariants({ size: "lg" })} to="/workers">
              {t("hero.findService")}
              <HugeiconsIcon aria-hidden="true" data-icon="inline-end" icon={ArrowRight01Icon} />
            </LocalizedLink>
            <LocalizedLink
              className={buttonVariants({ size: "lg", variant: "outline" })}
              to="/auth/register"
            >
              {t("hero.becomeProvider")}
            </LocalizedLink>
          </div>
          <p className="mt-7 max-w-md border-l-2 border-primary pl-4 text-sm leading-6 text-foreground">
            {t("hero.tagline")}
          </p>
        </div>
        <div className="lg:pl-2">
          <ServiceScene />
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  const { t } = useTranslation("home");

  return (
    <section className="scroll-mt-28 border-y border-border py-16 sm:py-24" id="services">
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <SectionHeading>{t("services.title")}</SectionHeading>
            <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
              {t("services.description")}
            </p>
          </div>
          <ul className="grid border-t border-border sm:grid-cols-2">
            {serviceCategories.map(({ icon, key }, index) => (
              <li
                className="border-b border-border sm:odd:border-r sm:even:pl-6 sm:odd:pr-6"
                key={key}
              >
                <LocalizedLink
                  className="group flex min-h-40 items-start justify-between gap-5 py-6 sm:min-h-44"
                  to={`/workers?category=${key}`}
                >
                  <span>
                    <HugeiconsIcon aria-hidden="true" className="size-6 text-primary" icon={icon} />
                    <span className="mt-6 block text-lg font-medium">
                      {t(`services.categories.${key}.title`)}
                    </span>
                    <span className="mt-2 block max-w-xs text-sm leading-6 text-muted-foreground">
                      {t(`services.categories.${key}.description`)}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-1 text-xs text-muted-foreground transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transform-none"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </LocalizedLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-7">
          <LocalizedLink
            className="inline-flex items-center gap-2 font-medium text-primary"
            to="/workers"
          >
            {t("services.browse")}
            <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} />
          </LocalizedLink>
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const { t } = useTranslation("home");

  return (
    <section className="site-container scroll-mt-28 py-16 sm:py-24" id="how-it-works">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="max-w-lg">
          <SectionHeading>{t("how.title")}</SectionHeading>
          <p className="mt-5 text-base leading-7 text-muted-foreground">{t("how.description")}</p>
        </div>
        <ol className="border-t border-border">
          {steps.map((step, index) => (
            <li
              className="grid gap-4 border-b border-border py-7 sm:grid-cols-[3rem_1fr] sm:gap-7"
              key={step}
            >
              <span aria-hidden="true" className="font-medium text-primary">
                0{index + 1}
              </span>
              <div>
                <h3 className="text-xl font-medium">{t(`how.steps.${step}.title`)}</h3>
                <p className="mt-2 max-w-xl leading-7 text-muted-foreground">
                  {t(`how.steps.${step}.description`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function AudiencesSection() {
  const { t } = useTranslation("home");

  return (
    <section className="scroll-mt-28 border-y border-border py-16 sm:py-24" id="about">
      <div className="site-container">
        <div className="max-w-3xl">
          <SectionHeading>{t("audiences.title")}</SectionHeading>
        </div>
        <div
          className="mt-12 grid overflow-hidden rounded-[var(--radius-xl)] border border-border lg:grid-cols-2"
          id="for-providers"
        >
          <div className="flex min-h-96 flex-col bg-card p-7 sm:p-10 lg:p-12">
            <div className="flex items-center gap-3 text-sm text-primary">
              <Home01IconBlock />
            </div>
            <h3 className="mt-auto max-w-md text-3xl leading-tight font-semibold tracking-tight sm:text-4xl [&:lang(bn)]:tracking-normal">
              {t("audiences.seeker.title")}
            </h3>
            <p className="mt-5 max-w-lg leading-7 text-muted-foreground">
              {t("audiences.seeker.description")}
            </p>
            <LocalizedLink
              className="mt-7 inline-flex items-center gap-2 font-medium text-primary"
              to="/workers"
            >
              {t("audiences.seeker.action")}
              <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} />
            </LocalizedLink>
          </div>
          <div className="flex min-h-96 flex-col border-t border-border bg-brand-soft p-7 sm:p-10 lg:border-t-0 lg:border-l lg:p-12">
            <div className="flex items-center gap-3 text-sm text-primary">
              <BriefcaseIconBlock />
            </div>
            <h3 className="mt-auto max-w-md text-3xl leading-tight font-semibold tracking-tight sm:text-4xl [&:lang(bn)]:tracking-normal">
              {t("audiences.provider.title")}
            </h3>
            <p className="mt-5 max-w-lg leading-7 text-muted-foreground">
              {t("audiences.provider.description")}
            </p>
            <LocalizedLink
              className="mt-7 inline-flex items-center gap-2 font-medium text-primary"
              to="/auth/register"
            >
              {t("audiences.provider.action")}
              <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} />
            </LocalizedLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function BenefitsSection() {
  const { t } = useTranslation("home");

  return (
    <section className="site-container scroll-mt-28 py-16 sm:py-24" id="why-loknibo">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeading>{t("why.title")}</SectionHeading>
          <p className="mt-5 max-w-md leading-7 text-muted-foreground">{t("why.description")}</p>
        </div>
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
          {benefits.map(({ icon, key }) => (
            <li className="border-t border-border pt-5" key={key}>
              <HugeiconsIcon aria-hidden="true" className="size-5 text-primary" icon={icon} />
              <h3 className="mt-6 text-lg font-medium">{t(`why.items.${key}.title`)}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t(`why.items.${key}.description`)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProductStorySection() {
  const { t } = useTranslation("home");

  return (
    <section className="border-y border-border py-16 sm:py-24">
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end lg:gap-16">
          <SectionHeading>{t("demo.title")}</SectionHeading>
          <p className="max-w-2xl leading-7 text-muted-foreground">{t("demo.description")}</p>
        </div>
        <div className="mt-10">
          <ProductDemo />
          <p className="mt-3 text-xs leading-5 text-muted-foreground">{t("demo.illustration")}</p>
        </div>
      </div>
    </section>
  );
}

function ClosingSection() {
  const { t } = useTranslation("home");

  return (
    <section className="site-container py-16 sm:py-24">
      <div className="rounded-[var(--radius-xl)] bg-primary px-6 py-12 text-primary-foreground sm:px-10 sm:py-16 lg:px-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 className="max-w-3xl text-4xl leading-tight font-semibold tracking-[-0.045em] text-balance sm:text-5xl [&:lang(bn)]:tracking-normal">
              {t("cta.title")}
            </h2>
            <p className="mt-5 max-w-xl leading-7 text-primary-foreground/80">
              {t("cta.description")}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <LocalizedLink
              className={buttonVariants({ variant: "secondary", size: "lg" })}
              to="/workers"
            >
              {t("cta.findService")}
              <HugeiconsIcon aria-hidden="true" data-icon="inline-end" icon={ArrowRight01Icon} />
            </LocalizedLink>
            <LocalizedLink
              className="inline-flex h-9 items-center justify-center rounded-lg border border-primary-foreground/35 px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/10"
              to="/auth/register"
            >
              {t("cta.becomeProvider")}
            </LocalizedLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="max-w-3xl text-3xl leading-tight font-semibold tracking-[-0.04em] text-balance sm:text-5xl sm:leading-[1.05] [&:lang(bn)]:tracking-normal">
      {children}
    </h2>
  );
}

function Home01IconBlock() {
  return (
    <span className="grid size-10 place-items-center rounded-lg border border-border bg-background">
      <HugeiconsIcon aria-hidden="true" icon={Home01Icon} />
    </span>
  );
}

function BriefcaseIconBlock() {
  return (
    <span className="grid size-10 place-items-center rounded-lg border border-border bg-card">
      <HugeiconsIcon aria-hidden="true" icon={BriefcaseBusinessIcon} />
    </span>
  );
}
