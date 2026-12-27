import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/common/language-switcher";
import { ThemeToggle } from "@/components/common/theme-toggle";

import { LokniboBrand } from "./loknibo-brand";
import { PublicFooter } from "./public-footer";
import { PublicNavigation } from "./public-navigation";

type AppShellProps = {
  children: React.ReactNode;
  showFooter?: boolean;
  variant?: "default" | "focused";
};

export function AppShell({ children, showFooter = true, variant = "default" }: AppShellProps) {
  const { t } = useTranslation(["common"]);

  if (variant === "focused") {
    return (
      <div className="min-h-svh bg-background text-foreground">
        <a className="skip-link" href="#main-content">
          {t("common:skipToContent")}
        </a>
        <header className="border-b border-border/80 bg-background">
          <div className="site-container flex min-h-16 items-center justify-between gap-6">
            <LokniboBrand />
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main id="main-content">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <a className="skip-link" href="#main-content">
        {t("common:skipToContent")}
      </a>
      <PublicNavigation />
      <main id="main-content">{children}</main>
      {showFooter && <PublicFooter />}
    </div>
  );
}
