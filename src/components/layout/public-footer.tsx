import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/common/language-switcher";
import { LocalizedLink } from "@/components/common/localized-link";
import { ThemeToggle } from "@/components/common/theme-toggle";

import { LokniboBrand } from "./loknibo-brand";

export function PublicFooter() {
  const { t } = useTranslation(["common", "navigation"]);

  return (
    <footer className="border-t border-border/80 bg-card">
      <div className="site-container py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div className="max-w-sm">
            <LokniboBrand />
            <p className="mt-5 text-sm leading-6 text-muted-foreground">
              {t("navigation:footer.about")}
            </p>
          </div>
          <nav
            aria-label={t("navigation:primary")}
            className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4"
          >
            <FooterGroup title={t("navigation:footer.explore")}>
              <FooterLink to="/workers">{t("navigation:public.findServices")}</FooterLink>
              <FooterLink to="/#services">{t("navigation:footer.browseCategories")}</FooterLink>
              <FooterLink to="/#how-it-works">{t("navigation:public.howItWorks")}</FooterLink>
            </FooterGroup>
            <FooterGroup title={t("navigation:footer.professionals")}>
              <FooterLink to="/auth/register">
                {t("navigation:public.items.becomeProvider")}
              </FooterLink>
              <FooterLink to="/#for-providers">
                {t("navigation:footer.providerBenefits")}
              </FooterLink>
            </FooterGroup>
            <FooterGroup title={t("navigation:footer.company")}>
              <FooterLink to="/#about">{t("navigation:public.about")}</FooterLink>
              <FooterLink to="/#why-loknibo">{t("navigation:public.items.whyLoknibo")}</FooterLink>
            </FooterGroup>
            <FooterGroup title={t("navigation:footer.legal")}>
              <FooterLink to="/legal/privacy">{t("navigation:privacy")}</FooterLink>
              <FooterLink to="/legal/terms">{t("navigation:terms")}</FooterLink>
            </FooterGroup>
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-6 border-t border-border pt-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {t("navigation:footer.copyright")}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-36">
              <p className="mb-2 text-xs text-muted-foreground">
                {t("navigation:footer.language")}
              </p>
              <LanguageSwitcher />
            </div>
            <div>
              <p className="mb-2 text-xs text-muted-foreground">{t("navigation:footer.theme")}</p>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterGroup({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div>
      <h2 className="text-sm font-medium">{title}</h2>
      <ul className="mt-4 grid gap-3 text-sm text-muted-foreground">{children}</ul>
    </div>
  );
}

function FooterLink({
  children,
  to,
}: {
  children: React.ReactNode;
  to: React.ComponentProps<typeof LocalizedLink>["to"];
}) {
  return (
    <li>
      <LocalizedLink className="inline-flex py-1 hover:text-foreground" to={to}>
        {children}
      </LocalizedLink>
    </li>
  );
}
