import type { ComponentProps, ReactNode } from "react";

import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/common/language-switcher";
import { LocalizedLink } from "@/components/common/localized-link";
import { ThemeToggle } from "@/components/common/theme-toggle";

import { LokniboBrand } from "./loknibo-brand";

// Only links to pages that exist. Help center, contact, and social profiles are
// added once those destinations are approved.
export function PublicFooter() {
  const { t } = useTranslation("navigation");

  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="site-container py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
          <div className="max-w-sm">
            <LokniboBrand />
            <p className="mt-5 text-sm leading-6 text-muted-foreground">{t("footer.about")}</p>
          </div>
          <nav
            aria-label={t("footer.navigation")}
            className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4"
          >
            <FooterGroup title={t("footer.explore")}>
              <FooterLink to="/discover">{t("public.discover")}</FooterLink>
              <FooterLink to="/how-it-works">{t("public.howItWorks")}</FooterLink>
            </FooterGroup>
            <FooterGroup title={t("footer.professionals")}>
              <FooterLink to="/for-professionals">{t("public.forProfessionals")}</FooterLink>
              <FooterLink to="/auth/register">{t("footer.createAccount")}</FooterLink>
            </FooterGroup>
            <FooterGroup title={t("footer.company")}>
              <FooterLink to="/about">{t("public.about")}</FooterLink>
            </FooterGroup>
            <FooterGroup title={t("footer.legal")}>
              <FooterLink to="/legal/privacy">{t("privacy")}</FooterLink>
              <FooterLink to="/legal/terms">{t("terms")}</FooterLink>
            </FooterGroup>
          </nav>
        </div>
        <div className="mt-14 flex flex-col gap-6 border-t border-border pt-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {t("footer.copyright")}
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-36">
              <p className="mb-2 text-xs text-muted-foreground">{t("footer.language")}</p>
              <LanguageSwitcher />
            </div>
            <div>
              <p className="mb-2 text-xs text-muted-foreground">{t("footer.theme")}</p>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterGroup({ children, title }: { children: ReactNode; title: string }) {
  return (
    <div>
      <h2 className="text-sm font-medium">{title}</h2>
      <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">{children}</ul>
    </div>
  );
}

function FooterLink({
  children,
  to,
}: {
  children: ReactNode;
  to: ComponentProps<typeof LocalizedLink>["to"];
}) {
  return (
    <li>
      <LocalizedLink
        className="inline-flex py-1 transition-colors hover:text-foreground focus-visible:text-foreground"
        to={to}
      >
        {children}
      </LocalizedLink>
    </li>
  );
}
