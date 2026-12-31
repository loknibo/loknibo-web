import type { CSSProperties, ReactNode } from "react";

import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { LocalizedLink, type LocalizedLinkPath } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function MarketingHeading({
  align = "left",
  description,
  id,
  title,
}: {
  align?: "left" | "center";
  description: ReactNode;
  id?: string;
  title: ReactNode;
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <h1 className="rise-in text-page-title text-balance" id={id}>
        {title}
      </h1>
      <p
        className="rise-in mt-6 text-lead text-pretty text-muted-foreground"
        style={{ "--rise-delay": "80ms" } as CSSProperties}
      >
        {description}
      </p>
    </div>
  );
}

export function SectionHeading({
  action,
  align = "left",
  description,
  id,
  title,
}: {
  action?: ReactNode;
  align?: "left" | "center";
  description?: ReactNode;
  id?: string;
  title: ReactNode;
}) {
  return (
    <div
      className={
        align === "center"
          ? "mx-auto max-w-3xl text-center"
          : "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-10"
      }
    >
      <div className="max-w-2xl">
        <h2 className="text-section-title text-balance" id={id}>
          {title}
        </h2>
        {description ? (
          <p className="mt-4 text-lead text-pretty text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

type FinalCtaProps = {
  description: ReactNode;
  primaryLabel: ReactNode;
  primaryTo: LocalizedLinkPath;
  secondaryLabel?: ReactNode;
  secondaryTo?: LocalizedLinkPath;
  title: ReactNode;
};

// The closing call to action shared by the homepage and every public subpage.
export function FinalCta({
  description,
  primaryLabel,
  primaryTo,
  secondaryLabel,
  secondaryTo,
  title,
}: FinalCtaProps) {
  return (
    <section aria-labelledby="final-cta-heading" className="section-y border-t border-border">
      <div className="site-container flex flex-col items-center text-center">
        <h2 className="text-section-title max-w-[18ch] text-balance" id="final-cta-heading">
          {title}
        </h2>
        <p
          className="mt-4 max-w-md text-lead text-pretty text-muted-foreground"
          data-landing-cta-description=""
        >
          {description}
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <LocalizedLink
            className={buttonVariants({ size: "lg" })}
            data-landing-cta-primary=""
            to={primaryTo}
          >
            {primaryLabel}
            <Icon
              aria-hidden="true"
              className="rtl:rotate-180"
              data-icon="inline-end"
              icon={ArrowRight01Icon}
            />
          </LocalizedLink>
          {secondaryLabel && secondaryTo ? (
            <LocalizedLink
              className={buttonVariants({ size: "lg", variant: "ghost" })}
              to={secondaryTo}
            >
              {secondaryLabel}
            </LocalizedLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}
