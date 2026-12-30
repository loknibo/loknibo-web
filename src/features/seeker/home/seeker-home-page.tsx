import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { useTranslation } from "react-i18next";

import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { CategoryGrid } from "../components/category-grid";
import { LocationSelector } from "../components/location-selector";
import { NearbyProviders } from "../components/nearby-providers";
import { SeekerSearchField } from "../components/seeker-search-field";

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

  const submitSearch = () => {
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

      <SeekerSearchField
        className="mt-6 max-w-2xl"
        onChange={setQuery}
        onSubmit={submitSearch}
        value={query}
      />

      <CategoryGrid />
      <NearbyProviders />
    </div>
  );
}
