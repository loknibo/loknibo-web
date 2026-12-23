import { useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useTranslation } from "react-i18next";

import { getLocalizedPath } from "@/i18n/locale-utils";
import { isSupportedLocale, supportedLocales } from "@/i18n/locales";
import { useLocale } from "@/i18n/use-locale";

export function LanguageSwitcher() {
  const [isReady, setIsReady] = useState(false);
  const router = useRouter();
  const location = useRouterState({ select: (state) => state.location });
  const locale = useLocale();
  const { t } = useTranslation("common");

  useEffect(() => {
    setIsReady(true);
  }, []);

  const switchLocale = (targetLocale: string) => {
    if (!isSupportedLocale(targetLocale)) {
      return;
    }

    if (targetLocale === locale) {
      return;
    }

    void router.navigate({
      href: getLocalizedPath(location.href, targetLocale),
      replace: true,
      state: true,
    });
  };

  return (
    <label className="flex items-center">
      <span className="sr-only">{t("locale.switch")}</span>
      <select
        className="h-9 rounded-lg border border-input bg-card px-2 text-sm font-medium text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
        disabled={!isReady}
        onChange={(event) => switchLocale(event.target.value)}
        value={locale}
      >
        {supportedLocales.map((item) => (
          <option key={item} value={item}>
            {t(`locale.${item}`)}
          </option>
        ))}
      </select>
    </label>
  );
}
