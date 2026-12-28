import type { ReactNode } from "react";

import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { LocalizedLink, type LocalizedLinkPath } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";

export function MarketingHeading({
  align = "left",
  description,
  title,
}: {
  align?: "left" | "center";
  description: ReactNode;
  title: ReactNode;
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <h1 className="text-[clamp(2.75rem,7vw,5rem)] leading-[0.98] font-semibold tracking-[-0.055em] text-balance [&:lang(bn)]:tracking-normal">
        {title}
      </h1>
      <p className="mt-7 text-lg leading-8 text-muted-foreground sm:text-xl">{description}</p>
    </div>
  );
}

export function SectionHeading({
  description,
  title,
}: {
  description?: ReactNode;
  title: ReactNode;
}) {
  return (
    <div className="max-w-3xl">
      <h2 className="text-3xl leading-tight font-semibold tracking-[-0.04em] text-balance sm:text-5xl sm:leading-[1.05] [&:lang(bn)]:tracking-normal">
        {title}
      </h2>
      {description && (
        <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">{description}</p>
      )}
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

export function FinalCta({
  description,
  primaryLabel,
  primaryTo,
  secondaryLabel,
  secondaryTo,
  title,
}: FinalCtaProps) {
  return (
    <section className="site-container py-16 sm:py-24">
      <div className="grid gap-8 rounded-2xl bg-primary px-6 py-12 text-primary-foreground sm:px-10 sm:py-16 lg:grid-cols-[1fr_auto] lg:items-end lg:px-16">
        <div>
          <h2 className="max-w-3xl text-4xl leading-tight font-semibold tracking-[-0.04em] text-balance sm:text-5xl [&:lang(bn)]:tracking-normal">
            {title}
          </h2>
          <p className="mt-5 max-w-2xl leading-7">{description}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <LocalizedLink
            className={buttonVariants({ size: "lg", variant: "outline" })}
            to={primaryTo}
          >
            {primaryLabel}
            <HugeiconsIcon aria-hidden="true" data-icon="inline-end" icon={ArrowRight01Icon} />
          </LocalizedLink>
          {secondaryLabel && secondaryTo && (
            <LocalizedLink
              className="inline-flex h-9 items-center justify-center rounded-full border border-primary-foreground/35 px-4 text-sm font-medium transition-colors hover:bg-primary-foreground/10"
              to={secondaryTo}
            >
              {secondaryLabel}
            </LocalizedLink>
          )}
        </div>
      </div>
    </section>
  );
}
