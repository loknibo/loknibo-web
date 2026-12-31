import { type ReactNode, useId } from "react";

import { useTranslation } from "react-i18next";

type OnboardingLayoutProps = {
  children: ReactNode;
  aside: ReactNode;
  progress?: ReactNode;
};

export function OnboardingLayout({ children, aside, progress }: OnboardingLayoutProps) {
  const { t } = useTranslation("auth");
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="site-container pt-8 pb-14 sm:pt-12 lg:py-14">
      <h1 className="sr-only" id={headingId}>
        {t("onboarding.title")}
      </h1>
      {/* The form comes first in the DOM so it is reached first; the stepper rail
          is placed before it visually from the lg breakpoint. */}
      <div className="mx-auto w-full max-w-xl lg:grid lg:max-w-6xl lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start lg:gap-16 xl:grid-cols-[20rem_minmax(0,1fr)] xl:gap-24">
        <div className="rise-in lg:order-2 lg:max-w-xl lg:pt-4">
          {progress}
          {children}
        </div>
        <div className="lg:order-1 lg:sticky lg:top-24">{aside}</div>
      </div>
    </section>
  );
}
