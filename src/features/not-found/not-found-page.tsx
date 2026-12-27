import { useRouter } from "@tanstack/react-router";

import { ArrowLeft01Icon, ArrowRight01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { LokniboBrand } from "@/components/layout/loknibo-brand";
import { Button, buttonVariants } from "@/components/ui/button";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

const entranceTransition = { duration: 0.6, ease: [0.23, 1, 0.32, 1] } as const;

export function NotFoundPage() {
  const { t } = useTranslation(["common", "navigation"]);
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const goBack = () => {
    const referrer = document.referrer;
    const routeIndex = window.history.state?.__TSR_index;
    const hasRoutedHistory = typeof routeIndex === "number" && routeIndex > 0;
    const hasSameOriginReferrer =
      referrer.length > 0 &&
      new URL(referrer, window.location.href).origin === window.location.origin;
    const hasUsefulHistory =
      window.history.length > 1 && (hasRoutedHistory || hasSameOriginReferrer);

    if (hasUsefulHistory) {
      window.history.back();
      return;
    }

    void router.navigate({ href: getLocalizedPath("/", locale), replace: true });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <title>{`${t("common:notFoundPageTitle")} | ${t("common:brand")}`}</title>
      <meta content={t("common:notFoundDescription")} name="description" />
      <header className="border-b border-border/80 bg-background">
        <div className="site-container flex min-h-17 items-center justify-between gap-4">
          <LokniboBrand />
          <LocalizedLink
            aria-label={t("common:notFoundHomeLink")}
            className="nav-link inline-flex min-h-11 items-center gap-2 text-foreground"
            to="/"
          >
            <span className="hidden sm:inline">{t("common:notFoundHomeLink")}</span>
            <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} />
          </LocalizedLink>
        </div>
      </header>

      <main className="grid flex-1 place-items-center overflow-hidden px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
        <motion.section
          animate={{ opacity: 1, y: 0 }}
          aria-labelledby="not-found-title"
          className="mx-auto w-full max-w-3xl text-center"
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          transition={entranceTransition}
        >
          <p className="text-xs font-semibold text-muted-foreground">
            {t("common:notFoundPageTitle")}
          </p>
          <h1
            aria-label="404"
            className="mt-6 flex items-baseline justify-center gap-1 text-[7rem] leading-none font-semibold sm:gap-2 sm:text-[10rem] lg:text-[12rem]"
          >
            <span aria-hidden="true" className="-rotate-6 text-muted-foreground/35">
              4
            </span>
            <span aria-hidden="true">0</span>
            <span aria-hidden="true" className="rotate-6 text-muted-foreground/35">
              4
            </span>
          </h1>

          <div aria-hidden="true" className="relative mx-auto my-8 h-28 w-72 max-w-full sm:my-10">
            <div className="absolute top-7 left-1/2 h-16 w-64 -translate-x-1/2 -rotate-6 rounded-[50%] border border-dashed border-border" />
            <span className="absolute top-19 left-4 size-2 rounded-full border border-border bg-background" />
            <span className="absolute top-5 right-7 size-1.5 rounded-full bg-primary/35" />
            <span className="absolute right-20 bottom-3 size-1.5 rounded-full border border-border bg-background" />
            <motion.div
              animate={reduceMotion ? { y: 0 } : { y: [0, -7, 0] }}
              className="absolute top-0 left-1/2 grid size-12 -translate-x-1/2 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg"
              transition={
                reduceMotion
                  ? undefined
                  : { duration: 3.6, ease: "easeInOut", repeat: Number.POSITIVE_INFINITY }
              }
            >
              <HugeiconsIcon icon={Location01Icon} size={22} strokeWidth={1.8} />
            </motion.div>
          </div>

          <h2
            className="text-3xl leading-tight font-semibold sm:text-4xl lg:text-[2.5rem]"
            id="not-found-title"
          >
            {t("common:notFoundTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
            {t("common:notFoundDescription")}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <LocalizedLink
              className={buttonVariants({
                className: "h-11 w-full sm:w-auto",
                size: "lg",
              })}
              to="/"
            >
              {t("common:notFoundHomeAction")}
              <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} />
            </LocalizedLink>
            <Button
              className="h-11 w-full sm:w-auto"
              onClick={goBack}
              size="lg"
              type="button"
              variant="outline"
            >
              <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} />
              {t("common:notFoundHistoryAction")}
            </Button>
          </div>

          <nav
            aria-label={t("common:notFoundHelpfulLinks")}
            className="mx-auto mt-12 flex max-w-xl flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-border pt-6"
          >
            <LocalizedLink
              className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground"
              to="/workers"
            >
              {t("common:notFoundDiscoverServices")}
            </LocalizedLink>
            <LocalizedLink
              className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground"
              to="/#how-it-works"
            >
              {t("navigation:public.howItWorks")}
            </LocalizedLink>
            <LocalizedLink
              className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground"
              to="/auth/register"
            >
              {t("common:notFoundBecomeProfessional")}
            </LocalizedLink>
          </nav>
        </motion.section>
      </main>

      <footer className="border-t border-border/80 bg-card">
        <div className="site-container flex min-h-18 flex-col items-start justify-center gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <LokniboBrand className="text-sm" />
          <p>
            © {new Date().getFullYear()} {t("navigation:footer.copyright")}
          </p>
        </div>
      </footer>
    </div>
  );
}
