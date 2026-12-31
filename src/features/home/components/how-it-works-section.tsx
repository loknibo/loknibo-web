import { useRef } from "react";

import { motion, useReducedMotion, useScroll } from "motion/react";
import { useTranslation } from "react-i18next";

import { SeeAllLink } from "@/components/common/see-all-link";

import { Reveal } from "../../marketing/components/reveal";

const steps = ["find", "compare", "done"] as const;

export function HowItWorksSection() {
  const { t, i18n } = useTranslation("home");
  const listRef = useRef<HTMLOListElement>(null);
  const reduceMotion = useReducedMotion();
  // The rail fills as the steps scroll through the middle of the viewport.
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 70%", "end 55%"],
  });
  const stepNumber = new Intl.NumberFormat(i18n.language, { minimumIntegerDigits: 2 });

  return (
    <section aria-labelledby="how-heading" className="section-y bg-muted/45">
      <div className="site-container grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-section-title max-w-[16ch] text-balance" id="how-heading">
            {t("how.title")}
          </h2>
          <p className="mt-4 max-w-md text-lead text-pretty text-muted-foreground">
            {t("how.description")}
          </p>
          <div className="mt-6">
            <SeeAllLink to="/how-it-works">{t("how.learnMore")}</SeeAllLink>
          </div>
        </div>

        <ol className="relative grid gap-12 ps-16 sm:gap-16 sm:ps-20" ref={listRef}>
          <span
            aria-hidden="true"
            className="absolute inset-y-2 start-[1.375rem] w-px bg-border sm:start-[1.875rem]"
          />
          <motion.span
            aria-hidden="true"
            className="absolute inset-y-2 start-[1.375rem] w-px origin-top bg-foreground sm:start-[1.875rem]"
            style={{ scaleY: reduceMotion ? 1 : scrollYProgress }}
          />
          {steps.map((step, index) => (
            <li className="relative" key={step}>
              <span
                aria-hidden="true"
                className="absolute -start-16 top-0 grid size-11 place-items-center rounded-full border border-border bg-background font-medium text-sm tabular-nums sm:-start-20 sm:size-15 sm:text-base"
              >
                {stepNumber.format(index + 1)}
              </span>
              <Reveal>
                <h3 className="text-2xl font-semibold tracking-tight sm:pt-3 [&:lang(bn)]:tracking-normal">
                  {t(`how.steps.${step}.title`)}
                </h3>
                <p className="mt-3 max-w-md leading-7 text-muted-foreground">
                  {t(`how.steps.${step}.description`)}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
