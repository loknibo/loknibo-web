import { Location01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

const proposalKeys = ["proposalOne", "proposalTwo"] as const;

export function ProductDemo() {
  const { t } = useTranslation("home");

  return (
    <div className="grid overflow-hidden rounded-[var(--radius-xl)] border border-border bg-card lg:grid-cols-[1.05fr_1.15fr]">
      <article className="flex flex-col border-b border-border p-5 sm:p-8 lg:border-r lg:border-b-0">
        <p className="text-sm font-medium text-primary">{t("demo.jobLabel")}</p>
        <h3 className="mt-5 text-2xl leading-8 font-semibold tracking-tight sm:text-3xl">
          {t("demo.jobTitle")}
        </h3>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">{t("demo.jobDescription")}</p>
        <dl className="mt-auto grid gap-3 border-t border-border pt-6 text-sm">
          <div className="flex items-center gap-2">
            <HugeiconsIcon aria-hidden="true" className="text-primary" icon={Location01Icon} />
            <dt className="sr-only">{t("demo.jobLocation")}</dt>
            <dd>{t("demo.jobLocation")}</dd>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            <dt className="sr-only">{t("demo.jobTiming")}</dt>
            <dd>{t("demo.jobTiming")}</dd>
          </div>
        </dl>
      </article>
      <div className="bg-muted/50 p-5 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-semibold">{t("demo.proposalsLabel")}</h3>
          <span aria-hidden="true" className="h-px w-12 bg-primary" />
        </div>
        <div className="mt-5 grid gap-3">
          {proposalKeys.map((key, index) => (
            <article className="rounded-lg border border-border bg-card p-5" key={key}>
              <div className="flex items-center justify-between gap-4">
                <p className="font-medium">{t(`demo.${key}.label`)}</p>
                <span aria-hidden="true" className="text-xs text-muted-foreground">
                  0{index + 1}
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {t(`demo.${key}.description`)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
