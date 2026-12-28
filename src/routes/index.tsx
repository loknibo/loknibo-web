import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

import { readLocalePreference } from "@/i18n/locale-preference";
import { getLocalizedPath } from "@/i18n/locale-utils";

export const Route = createFileRoute("/")({
  component: LocaleEntryRoute,
});

function LocaleEntryRoute() {
  useEffect(() => {
    window.location.replace(getLocalizedPath("/", readLocalePreference()));
  }, []);

  return null;
}
