import {
  ArrowRight01Icon,
  BriefcaseBusinessIcon,
  CircleCheckIcon,
  DeliveryTruck01Icon,
  Hammer01Icon,
  Home01Icon,
  Location01Icon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { AppShell } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";

const serviceCategories = [
  { key: "home", icon: Home01Icon },
  { key: "trades", icon: Wrench01Icon },
  { key: "construction", icon: Hammer01Icon },
  { key: "delivery", icon: DeliveryTruck01Icon },
] as const;

export function HomePage() {
  const { t } = useTranslation("home");

  return (
    <AppShell>
      <section className="hero-grid site-container py-16 sm:py-24">
        <div className="flex max-w-2xl flex-col items-start gap-7">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-6xl lg:text-7xl">
            {t("title")}
          </h1>
          <p className="max-w-xl text-lg leading-8 text-muted-foreground">{t("description")}</p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <LocalizedLink className={buttonVariants({ size: "lg" })} to="/workers">
              {t("actions.findWorker")}
              <HugeiconsIcon aria-hidden="true" data-icon="inline-end" icon={ArrowRight01Icon} />
            </LocalizedLink>
            <LocalizedLink
              className={buttonVariants({ variant: "outline", size: "lg" })}
              to="/jobs"
            >
              {t("actions.browseJobs")}
            </LocalizedLink>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <HugeiconsIcon aria-hidden="true" icon={Location01Icon} />
              {t("benefits.local")}
            </span>
            <span className="flex items-center gap-2">
              <HugeiconsIcon aria-hidden="true" icon={BriefcaseBusinessIcon} />
              {t("benefits.singleAccount")}
            </span>
          </div>
        </div>
        <section aria-label={t("preview.label")} className="marketplace-preview">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="text-sm font-medium">{t("preview.title")}</p>
              <p className="text-xs text-muted-foreground">{t("preview.description")}</p>
            </div>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">
              {t("preview.location")}
            </span>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-2">
            {serviceCategories.map(({ key, icon }) => (
              <article className="rounded-xl border border-border bg-card p-4" key={key}>
                <HugeiconsIcon aria-hidden="true" className="text-primary" icon={icon} />
                <h2 className="mt-5 font-medium">{t(`categories.${key}.title`)}</h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {t(`categories.${key}.description`)}
                </p>
              </article>
            ))}
          </div>
          <div className="m-4 mt-0 flex items-center gap-3 rounded-xl bg-primary p-4 text-primary-foreground">
            <HugeiconsIcon aria-hidden="true" icon={CircleCheckIcon} />
            <p className="text-sm">{t("preview.assurance")}</p>
          </div>
        </section>
      </section>
      <section className="border-y border-border bg-muted/40 py-14">
        <div className="site-container">
          <p className="eyebrow">{t("steps.eyebrow")}</p>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <article>
              <span className="step-number">01</span>
              <h2 className="mt-4 text-xl font-medium">{t("steps.describe.title")}</h2>
              <p className="mt-2 leading-7 text-muted-foreground">
                {t("steps.describe.description")}
              </p>
            </article>
            <article>
              <span className="step-number">02</span>
              <h2 className="mt-4 text-xl font-medium">{t("steps.connect.title")}</h2>
              <p className="mt-2 leading-7 text-muted-foreground">
                {t("steps.connect.description")}
              </p>
            </article>
            <article>
              <span className="step-number">03</span>
              <h2 className="mt-4 text-xl font-medium">{t("steps.manage.title")}</h2>
              <p className="mt-2 leading-7 text-muted-foreground">
                {t("steps.manage.description")}
              </p>
            </article>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
