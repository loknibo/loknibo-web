import { useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";

import { LocalizedLink, type LocalizedLinkPath } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";
import { getLocalizedPath } from "@/i18n/locale-utils";
import { useLocale } from "@/i18n/use-locale";

import { LokniboBrand } from "./loknibo-brand";

type NavigationItem = {
  href: LocalizedLinkPath;
  label: "discover" | "howItWorks" | "forProfessionals" | "about";
};

const navigationItems: NavigationItem[] = [
  { href: "/discover", label: "discover" },
  { href: "/how-it-works", label: "howItWorks" },
  { href: "/for-professionals", label: "forProfessionals" },
  { href: "/about", label: "about" },
];

export function PublicNavigation() {
  const { t } = useTranslation("navigation");
  const locale = useLocale();
  const location = useLocation();
  const [ready, setReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    const updateScrolledState = () => setScrolled(window.scrollY > 8);
    updateScrolledState();
    window.addEventListener("scroll", updateScrolledState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolledState);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled ? "border-border" : "border-transparent"
      }`}
    >
      {/* The blur lives on this layer, not the header: a backdrop-filter on the
          header would make it the containing block for the fixed mobile menu,
          shrinking the menu to the header's height once the page scrolls. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 transition-colors duration-200 ${
          scrolled ? "bg-background/95 backdrop-blur-xl" : "bg-background"
        }`}
      />
      <div className="site-container flex min-h-16 items-center justify-between gap-4 lg:min-h-18">
        <LokniboBrand />
        <nav aria-label={t("primary")} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navigationItems.map((item) => {
              const active = location.pathname === getLocalizedPath(item.href, locale);
              return (
                <li key={item.href}>
                  <LocalizedLink
                    aria-current={active ? "page" : undefined}
                    className="inline-flex min-h-9 items-center rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground aria-[current=page]:text-foreground"
                    data-active-page={active || undefined}
                    to={item.href}
                  >
                    {t(`public.${item.label}`)}
                  </LocalizedLink>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <LocalizedLink className="nav-link inline-flex text-foreground" to="/auth/login">
            {t("public.login")}
          </LocalizedLink>
          <LocalizedLink className={buttonVariants()} to="/auth/register">
            {t("public.getStarted")}
          </LocalizedLink>
        </div>
        <MobileNavigation ready={ready} />
      </div>
    </header>
  );
}

function MobileNavigation({ ready }: { ready: boolean }) {
  const { t } = useTranslation("navigation");
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    // Lock page scroll while the menu is open. When a scrollbar takes up space,
    // `scrollbar-gutter: stable` keeps that space reserved so hiding it does
    // not widen the page and shift the layout. Overlay or hidden scrollbars
    // take no space, and reserving a gutter there would shift it instead.
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousScrollbarGutter = root.style.scrollbarGutter;
    const scrollbarTakesSpace = window.innerWidth > root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbarTakesSpace) {
      root.style.scrollbarGutter = "stable";
    }
    const firstLink = window.setTimeout(
      () => panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus(),
      0,
    );
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && panelRef.current) {
        const focusableSelector = `a[href], button:not([disabled])`;
        const controls = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(focusableSelector),
        );
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", closeWithEscape);
    return () => {
      window.clearTimeout(firstLink);
      root.style.overflow = previousOverflow;
      root.style.scrollbarGutter = previousScrollbarGutter;
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        aria-controls="mobile-navigation-panel"
        aria-expanded={open}
        aria-label={open ? t("public.closeMenu") : t("public.openMenu")}
        className={buttonVariants({ size: "icon", variant: "outline" })}
        disabled={!ready}
        onClick={() => setOpen((current) => !current)}
        ref={triggerRef}
        type="button"
      >
        <MenuIcon open={open} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="fixed inset-x-0 top-16 bottom-0 z-50 border-t border-border bg-background"
            exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
            id="mobile-navigation-panel"
            initial={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
            ref={panelRef}
            transition={{ duration: reduceMotion ? 0.01 : 0.18, ease: [0.23, 1, 0.32, 1] }}
          >
            <nav aria-label={t("primary")} className="site-container flex h-full flex-col py-8">
              <motion.ul
                animate="visible"
                className="grid"
                initial="hidden"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.045 } },
                }}
              >
                {navigationItems.map((item) => (
                  <motion.li
                    key={item.href}
                    variants={{
                      hidden: { opacity: 0, y: reduceMotion ? 0 : 6 },
                      visible: { opacity: 1, y: 0 },
                    }}
                  >
                    <LocalizedLink
                      className="flex min-h-16 items-center text-2xl font-medium"
                      onClick={() => setOpen(false)}
                      to={item.href}
                    >
                      {t(`public.${item.label}`)}
                    </LocalizedLink>
                  </motion.li>
                ))}
              </motion.ul>
              <div className="mt-auto grid gap-3 pb-4">
                <LocalizedLink
                  className={buttonVariants({ size: "lg", variant: "outline" })}
                  onClick={() => setOpen(false)}
                  to="/auth/login"
                >
                  {t("public.login")}
                </LocalizedLink>
                <LocalizedLink
                  className={buttonVariants({ size: "lg" })}
                  onClick={() => setOpen(false)}
                  to="/auth/register"
                >
                  {t("public.getStarted")}
                </LocalizedLink>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span aria-hidden="true" className="relative block size-4">
      <span
        className={`absolute top-1/2 left-1/2 h-px w-4 -translate-x-1/2 bg-current transition-transform duration-200 ${
          open ? "translate-y-0 rotate-45" : "-translate-y-1"
        }`}
        data-mobile-menu-line
      />
      <span
        className={`absolute top-1/2 left-1/2 h-px w-4 -translate-x-1/2 bg-current transition-transform duration-200 ${
          open ? "translate-y-0 -rotate-45" : "translate-y-1"
        }`}
        data-mobile-menu-line
      />
    </span>
  );
}
