import { useRouter } from "@tanstack/react-router";
import { type FormEvent, useEffect, useId, useState } from "react";

import { Location01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

const fieldClass =
  "group/field relative flex min-w-0 flex-1 items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-muted/60 has-[input:focus-visible]:bg-muted/60 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring";

const inputClass =
  "w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/80 sm:text-sm";

// Service + area search. Submits to the seeker search page, the product's real
// discovery surface. Discovery sits behind sign-in, so an anonymous visitor is
// asked to log in first (the guard does not yet carry the query through).
export function MarketingSearch({ className }: { className?: string }) {
  const { t } = useTranslation("marketing");
  const locale = useLocale();
  const router = useRouter();
  const id = useId();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const query = String(formData.get("q") ?? "").trim();
    const area = String(formData.get("area") ?? "").trim();
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (area) search.set("area", area);
    const queryString = search.toString();
    void router.navigate({
      href: `${getLocalizedPath("/seeker/search", locale)}${queryString ? `?${queryString}` : ""}`,
    });
  };

  return (
    <form
      aria-label={t("search.label")}
      className={cn(
        "flex flex-col gap-1 rounded-2xl border border-border bg-card p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.18)] sm:flex-row sm:items-center dark:shadow-none",
        className,
      )}
      onSubmit={handleSubmit}
    >
      <div className={fieldClass}>
        <Icon
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground"
          icon={Search01Icon}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <label className="text-xs font-medium text-foreground" htmlFor={`${id}-q`}>
            {t("search.serviceLabel")}
          </label>
          <input
            autoComplete="off"
            className={inputClass}
            id={`${id}-q`}
            name="q"
            placeholder={t("search.servicePlaceholder")}
            type="text"
          />
        </div>
      </div>
      <span aria-hidden="true" className="mx-4 h-px bg-border sm:mx-0 sm:h-8 sm:w-px" />
      <div className={fieldClass}>
        <Icon
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground"
          icon={Location01Icon}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <label className="text-xs font-medium text-foreground" htmlFor={`${id}-area`}>
            {t("search.locationLabel")}
          </label>
          <input
            autoComplete="address-level2"
            className={inputClass}
            id={`${id}-area`}
            name="area"
            placeholder={t("search.locationPlaceholder")}
            type="text"
          />
        </div>
      </div>
      <Button
        className="h-12 px-6 sm:ms-1 sm:h-auto sm:self-stretch sm:rounded-xl sm:before:rounded-xl"
        disabled={!ready}
        size="lg"
        type="submit"
      >
        <Icon aria-hidden="true" data-icon="inline-start" icon={Search01Icon} />
        {t("search.submit")}
      </Button>
    </form>
  );
}
