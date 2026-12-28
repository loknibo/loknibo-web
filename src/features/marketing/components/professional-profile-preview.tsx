import { CircleCheckIcon, Location01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

export function ProfessionalProfilePreview() {
  const { t } = useTranslation("marketing");

  return (
    <div className="relative mx-auto max-w-2xl">
      <div className="absolute -inset-4 rounded-3xl bg-brand-soft/70" aria-hidden="true" />
      <article className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <div className="h-28 bg-brand-soft" />
        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-10 flex items-end justify-between gap-4">
            <div className="grid size-20 place-items-center rounded-2xl border-4 border-card bg-primary text-xl font-semibold text-primary-foreground">
              AR
            </div>
            <span className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
              <HugeiconsIcon
                aria-hidden="true"
                className="size-4 text-primary"
                icon={CircleCheckIcon}
              />
              {t("profilePreview.profile")}
            </span>
          </div>
          <div className="mt-5">
            <p className="text-xs text-muted-foreground">{t("profilePreview.example")}</p>
            <h3 className="mt-1 text-2xl font-semibold">{t("profilePreview.name")}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t("profilePreview.trade")}</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5">
              <HugeiconsIcon aria-hidden="true" className="size-3.5" icon={Location01Icon} />
              {t("profilePreview.location")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5">
              <HugeiconsIcon aria-hidden="true" className="size-3.5 text-primary" icon={StarIcon} />
              {t("profilePreview.rating")}
            </span>
          </div>
          <p className="mt-5 leading-7 text-muted-foreground">{t("profilePreview.description")}</p>
          <div className="mt-6 grid gap-2 sm:grid-cols-3">
            {(["portfolioOne", "portfolioTwo", "portfolioThree"] as const).map((item, index) => (
              <div
                className="flex aspect-[4/3] items-end rounded-lg border border-border bg-brand-soft p-3"
                key={item}
              >
                <span className="text-xs font-medium">{t(`profilePreview.${item}`)}</span>
                <span className="ml-auto text-xs text-muted-foreground">0{index + 1}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{t("profilePreview.disclaimer")}</p>
        </div>
      </article>
    </div>
  );
}
