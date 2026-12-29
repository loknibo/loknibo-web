import { useEffect, useId, useRef } from "react";

import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

import type { OnboardingMode } from "../types";

type OnboardingCompleteProps = {
  mode: OnboardingMode;
  onContinue: () => void;
};

export function OnboardingComplete({ mode, onContinue }: OnboardingCompleteProps) {
  const { t } = useTranslation("auth");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div aria-labelledby={headingId} className="py-6 text-center" role="status">
      <span className="mx-auto grid size-14 place-items-center rounded-full border border-success-border bg-success-soft text-success-foreground">
        <Icon
          aria-hidden="true"
          className="size-7"
          icon={CheckmarkCircle02Icon}
          strokeWidth={1.8}
        />
      </span>
      <h2
        className="mt-6 text-xl leading-7 font-semibold tracking-tight text-balance outline-none [&:lang(bn)]:tracking-normal"
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
      >
        {t("onboarding.complete.title")}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        {t(`onboarding.complete.subtitle.${mode}`)}
      </p>
      <Button className="mt-8 w-full sm:w-auto" onClick={onContinue} size="lg" type="button">
        {t("onboarding.complete.cta")}
      </Button>
    </div>
  );
}
