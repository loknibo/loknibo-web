import { useEffect, useState } from "react";

import { Moon01Icon, Sun01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";

export const themeStorageKey = "loknibo-theme";

type Theme = "light" | "dark";

function setTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  window.localStorage.setItem(themeStorageKey, theme);
}

export function ThemeToggle() {
  const [theme, setThemeState] = useState<Theme>("light");
  const [isReady, setIsReady] = useState(false);
  const { t } = useTranslation("common");

  useEffect(() => {
    setThemeState(document.documentElement.classList.contains("dark") ? "dark" : "light");
    setIsReady(true);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    setThemeState(nextTheme);
  };

  return (
    <Button
      aria-label={theme === "dark" ? t("theme.switchToLight") : t("theme.switchToDark")}
      disabled={!isReady}
      onClick={toggleTheme}
      size="icon"
      type="button"
      variant="outline"
    >
      <HugeiconsIcon aria-hidden="true" className="dark:hidden" icon={Sun01Icon} />
      <HugeiconsIcon aria-hidden="true" className="hidden dark:block" icon={Moon01Icon} />
    </Button>
  );
}
