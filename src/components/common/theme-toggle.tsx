import { useEffect, useState } from "react";

import { Moon01Icon, Sun01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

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
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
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
