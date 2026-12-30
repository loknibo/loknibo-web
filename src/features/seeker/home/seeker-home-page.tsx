import { useRouter } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { CategoryGrid } from "../components/category-grid";
import { LocationSelector } from "../components/location-selector";
import { NearbyProviders } from "../components/nearby-providers";

function greetingKey(hour: number): "greetingMorning" | "greetingAfternoon" | "greetingEvening" {
  if (hour < 12) {
    return "greetingMorning";
  }

  if (hour < 17) {
    return "greetingAfternoon";
  }

  return "greetingEvening";
}

export function SeekerHomePage() {
  const { t } = useTranslation("seeker");
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const greeting = t(`home.${greetingKey(new Date().getHours())}`);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    const search = trimmed ? `?q=${encodeURIComponent(trimmed)}` : "";
    void router.navigate({ href: getLocalizedPath(`/seeker/search${search}`, locale) });
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-6 sm:py-10">
      <header className="-ms-2 flex flex-wrap items-center gap-2">
        <LocationSelector />
      </header>

      <div className="mt-4 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{greeting}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{t("home.prompt")}</p>
      </div>

      <form className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row" onSubmit={handleSubmit}>
        <div className="relative flex-1">
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
            icon={Search01Icon}
          />
          <Input
            aria-label={t("home.searchLabel")}
            className="h-11 ps-9"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("home.searchPlaceholder")}
            type="search"
            value={query}
          />
        </div>
        <Button className="h-11 sm:w-auto" size="lg" type="submit">
          {t("home.searchSubmit")}
        </Button>
      </form>

      <CategoryGrid />
      <NearbyProviders />
    </div>
  );
}
