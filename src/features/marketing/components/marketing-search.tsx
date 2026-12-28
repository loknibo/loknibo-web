import { useRouter } from "@tanstack/react-router";
import { type FormEvent, useEffect, useState } from "react";

import { Location01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

type MarketingSearchProps = {
  compact?: boolean;
};

export function MarketingSearch({ compact = false }: MarketingSearchProps) {
  const { t } = useTranslation("marketing");
  const locale = useLocale();
  const router = useRouter();
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const submittedService = String(formData.get("service") ?? "");
    const submittedLocation = String(formData.get("location") ?? "");
    const search = new URLSearchParams();
    if (submittedService.trim()) search.set("service", submittedService.trim());
    if (submittedLocation.trim()) search.set("location", submittedLocation.trim());
    const query = search.toString();
    void router.navigate({
      href: `${getLocalizedPath("/workers", locale)}${query ? `?${query}` : ""}`,
    });
  };

  return (
    <form
      className={`grid gap-2 rounded-2xl border border-border items-center bg-card p-2 shadow-lg sm:grid-cols-[1fr_0.75fr_auto] ${
        compact ? "" : "w-full"
      }`}
      onSubmit={handleSubmit}
    >
      <label className="relative block" htmlFor="marketing-service-search">
        <span className="sr-only">{t("search.serviceLabel")}</span>
        <HugeiconsIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          icon={Search01Icon}
        />
        <Input
          className="h-11 border-transparent bg-background pl-10 shadow-none"
          id="marketing-service-search"
          name="service"
          onChange={(event) => setService(event.target.value)}
          placeholder={t("search.servicePlaceholder")}
          value={service}
        />
      </label>
      <label
        className="relative block border-t border-border sm:border-t-0 sm:border-l"
        htmlFor="marketing-location-search"
      >
        <span className="sr-only">{t("search.locationLabel")}</span>
        <HugeiconsIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          icon={Location01Icon}
        />
        <Input
          className="h-11 border-transparent bg-background pl-10 shadow-none"
          id="marketing-location-search"
          name="location"
          onChange={(event) => setLocation(event.target.value)}
          placeholder={t("search.locationPlaceholder")}
          value={location}
        />
      </label>
      <Button className="h-11 px-6" disabled={!ready} type="submit">
        {t("search.submit")}
      </Button>
    </form>
  );
}
