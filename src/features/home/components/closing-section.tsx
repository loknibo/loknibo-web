import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function ClosingSection() {
  const { t } = useTranslation("home");

  return (
    <section aria-labelledby="closing-heading" className="section-y border-t border-border">
      <div className="site-container flex flex-col items-center text-center">
        <h2 className="text-section-title max-w-[18ch] text-balance" id="closing-heading">
          {t("closing.title")}
        </h2>
        <p
          className="mt-4 max-w-md text-lead text-pretty text-muted-foreground"
          data-landing-cta-description=""
        >
          {t("closing.description")}
        </p>
        <LocalizedLink
          className={`${buttonVariants({ size: "lg" })} mt-8`}
          data-landing-cta-primary=""
          to="/discover"
        >
          {t("closing.action")}
          <Icon
            aria-hidden="true"
            className="rtl:rotate-180"
            data-icon="inline-end"
            icon={ArrowRight01Icon}
          />
        </LocalizedLink>
      </div>
    </section>
  );
}
