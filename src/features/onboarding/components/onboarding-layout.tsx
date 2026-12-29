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
    <section aria-labelledby={headingId} className="site-container pt-8 pb-12 sm:py-12 lg:py-16">
      <h1 className="sr-only" id={headingId}>
        {t("onboarding.title")}
      </h1>
      <div className="mx-auto w-full max-w-lg lg:grid lg:max-w-5xl lg:grid-cols-[32rem_minmax(0,1fr)] lg:items-start lg:gap-16 xl:gap-20">
        <div className="sm:rounded-2xl sm:border sm:border-border/80 sm:bg-card sm:p-8 lg:p-10">
          {progress}
          {children}
        </div>
        {aside}
      </div>
    </section>
  );
}
