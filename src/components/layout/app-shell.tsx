import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/common/language-switcher";
import { LocalizedLink } from "@/components/common/localized-link";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { buttonVariants } from "@/components/ui/button";

type AppShellProps = {
  children: React.ReactNode;
  showFooter?: boolean;
  variant?: "default" | "focused";
};

export function AppShell({ children, showFooter = true, variant = "default" }: AppShellProps) {
  const { t } = useTranslation(["common", "navigation"]);

  return (
    <div className="min-h-svh bg-background text-foreground">
      <a className="skip-link" href="#main-content">
        {t("common:skipToContent")}
      </a>
      <header className="border-b border-border/80 bg-background/95">
        <div className="site-container flex min-h-16 items-center justify-between gap-6">
          <LocalizedLink className="flex items-center gap-2 font-semibold tracking-tight" to="/">
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"
            >
              L
            </span>
            <span className="hidden min-[360px]:inline">{t("common:brand")}</span>
          </LocalizedLink>
          {variant === "focused" ? (
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          ) : (
            <nav aria-label={t("navigation:primary")} className="flex items-center gap-2">
              <LocalizedLink className="nav-link hidden sm:inline-flex" to="/workers">
                {t("navigation:workers")}
              </LocalizedLink>
              <LocalizedLink className="nav-link hidden sm:inline-flex" to="/jobs">
                {t("navigation:jobs")}
              </LocalizedLink>
              <LanguageSwitcher />
              <ThemeToggle />
              <LocalizedLink className={buttonVariants({ size: "sm" })} to="/auth/login">
                {t("navigation:signIn")}
              </LocalizedLink>
            </nav>
          )}
        </div>
      </header>
      <main id="main-content">{children}</main>
      {showFooter && (
        <footer className="border-t border-border/80">
          <div className="site-container flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">{t("common:siteTagline")}</p>
            <nav aria-label={t("navigation:legal")} className="flex gap-5 text-sm">
              <LocalizedLink className="nav-link" to="/legal/privacy">
                {t("navigation:privacy")}
              </LocalizedLink>
              <LocalizedLink className="nav-link" to="/legal/terms">
                {t("navigation:terms")}
              </LocalizedLink>
            </nav>
          </div>
        </footer>
      )}
    </div>
  );
}
