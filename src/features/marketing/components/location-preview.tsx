import { Location01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

export function LocationPreview() {
  const { t } = useTranslation("marketing");

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
      <div className="relative min-h-96 overflow-hidden bg-brand-soft">
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-70"
          viewBox="0 0 700 500"
        >
          <path
            className="fill-none stroke-border"
            d="M-30 80 730 310M-20 190 700 20M40-20l170 560M250-40l150 580M450-20l180 560M690 40 40 460"
            strokeWidth="22"
          />
          <path
            className="fill-none stroke-card"
            d="M-30 80 730 310M-20 190 700 20M40-20l170 560M250-40l150 580M450-20l180 560M690 40 40 460"
            strokeWidth="15"
          />
          <path
            className="fill-none stroke-primary/35"
            d="M80 430C190 320 240 350 330 240S520 130 660 70"
            strokeWidth="26"
          />
        </svg>
        <div className="absolute top-5 left-5 right-5 flex items-center gap-3 rounded-xl border border-border bg-card/95 px-4 py-3 shadow-sm backdrop-blur sm:right-auto sm:w-72">
          <HugeiconsIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground"
            icon={Search01Icon}
          />
          <span className="text-sm text-muted-foreground">{t("locationPreview.search")}</span>
        </div>
        {[
          ["18%", "38%"],
          ["52%", "25%"],
          ["70%", "58%"],
        ].map(([left, top]) => (
          <div
            className="absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-card bg-primary text-primary-foreground shadow-md"
            key={`${left}-${top}`}
            style={{ left, top }}
          >
            <HugeiconsIcon aria-hidden="true" className="size-4" icon={Location01Icon} />
          </div>
        ))}
        <div className="absolute right-4 bottom-4 left-4 rounded-xl border border-border bg-card p-4 shadow-md sm:right-auto sm:w-64">
          <p className="text-xs text-muted-foreground">{t("locationPreview.nearby")}</p>
          <p className="mt-1 font-medium">{t("locationPreview.service")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("locationPreview.area")}</p>
        </div>
      </div>
      <p className="border-t border-border px-5 py-4 text-xs leading-5 text-muted-foreground">
        {t("locationPreview.disclaimer")}
      </p>
    </div>
  );
}
