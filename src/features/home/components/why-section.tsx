import {
  Image02Icon,
  Location01Icon,
  MoneyReceive02Icon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";

import { SectionHeading } from "../../marketing/components/page-primitives";
import { Reveal } from "../../marketing/components/reveal";

const benefits = [
  { key: "local", icon: Location01Icon },
  { key: "pricing", icon: MoneyReceive02Icon },
  { key: "work", icon: Image02Icon },
  { key: "confidence", icon: UserCheck01Icon },
] as const;

export function WhySection() {
  const { t } = useTranslation("home");

  return (
    <section aria-labelledby="why-heading" className="section-y border-t border-border">
      <div className="site-container">
        <SectionHeading id="why-heading" title={t("why.title")} />
        <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <li key={benefit.key}>
              <Reveal>
                <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand-primary">
                  <Icon aria-hidden="true" className="size-5" icon={benefit.icon} />
                </span>
                <h3 className="mt-5 text-card-title">{t(`why.items.${benefit.key}.title`)}</h3>
                <p className="mt-2 leading-7 text-muted-foreground">
                  {t(`why.items.${benefit.key}.description`)}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
