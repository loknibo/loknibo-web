import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { useTranslation } from "react-i18next";

import { Photo } from "@/components/common/photo";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { CategoryGrid } from "../components/category-grid";
import { LocationSelector } from "../components/location-selector";
import { NearbyProviders } from "../components/nearby-providers";
import { SeekerSearchField } from "../components/seeker-search-field";
import { WorkStrip } from "../components/work-strip";

import { ActiveRequests } from "./active-requests";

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
    <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
      <section className="overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/10 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="rise-in p-6 sm:p-10">
          <div className="-ms-2">
            <LocationSelector />
          </div>
          <h1 className="text-app-title mt-5 sm:text-[2.75rem]">{greeting}</h1>
          <p className="text-lead mt-2 text-muted-foreground">{t("home.prompt")}</p>
          <SeekerSearchField
            className="mt-7 max-w-2xl"
            onChange={setQuery}
            onSubmit={submitSearch}
            value={query}
          />
        </div>
        <div className="relative hidden lg:block">
          <div className="photo-frame photo-reveal absolute inset-0">
            <Photo decorative name="artisan-workshop" priority sizes="384px" />
          </div>
        </div>
      </section>

      <ActiveRequests />
      <CategoryGrid />
      <WorkStrip />
      <NearbyProviders />
    </div>
  );
}
