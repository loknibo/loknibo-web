import { useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useTranslation } from "react-i18next";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { writeLocalePreference } from "@/i18n/locale-preference";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { isSupportedLocale, supportedLocales } from "@/i18n/locales";
import { useLocale } from "@/i18n/use-locale";

type LanguageSwitcherProps = {
  onLocaleChange?: () => void;
};

export function LanguageSwitcher({ onLocaleChange }: LanguageSwitcherProps) {
  const [isReady, setIsReady] = useState(false);
  const router = useRouter();
  const location = useRouterState({ select: (state) => state.location });
  const locale = useLocale();
  const { t } = useTranslation("common");
  const items = supportedLocales.map((item) => ({
    label: t(`locale.${item}`),
    value: item,
  }));

  useEffect(() => {
    setIsReady(true);
  }, []);

  const switchLocale = (targetLocale: string | null) => {
    if (targetLocale === null || !isSupportedLocale(targetLocale)) {
      return;
    }

    if (targetLocale === locale) {
      return;
    }

    writeLocalePreference(targetLocale);
    onLocaleChange?.();
    void router.navigate({
      href: getLocalizedPath(location.href, targetLocale),
      replace: true,
      state: true,
    });
  };

  return (
    <Select disabled={!isReady} items={items} onValueChange={switchLocale} value={locale}>
      <SelectTrigger aria-label={t("locale.switch")} className="min-w-24 bg-card">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
