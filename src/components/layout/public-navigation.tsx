import { useEffect, useRef, useState } from "react";

import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";

import { LocalizedLink, type LocalizedLinkPath } from "@/components/common/localized-link";
import { buttonVariants } from "@/components/ui/button";

import { LokniboBrand } from "./loknibo-brand";

type NavigationItemLabel =
  | "aboutLoknibo"
  | "becomeProvider"
  | "browseCategories"
  | "findProfessionals"
  | "providerBenefits"
  | "whyLoknibo";

type NavigationItemDescription =
  | "aboutLokniboDescription"
  | "becomeProviderDescription"
  | "browseCategoriesDescription"
  | "findProfessionalsDescription"
  | "providerBenefitsDescription"
  | "whyLokniboDescription";

type NavigationItem = {
  descriptionKey: NavigationItemDescription;
  labelKey: NavigationItemLabel;
  to: LocalizedLinkPath;
};

type NavigationGroup = {
  id: "services" | "providers" | "about";
  labelKey: "findServices" | "forProviders" | "about";
  items: NavigationItem[];
};

const navigationGroups: NavigationGroup[] = [
  {
    id: "services",
    labelKey: "findServices",
    items: [
      {
        labelKey: "browseCategories",
        descriptionKey: "browseCategoriesDescription",
        to: "/#services",
      },
      {
        labelKey: "findProfessionals",
        descriptionKey: "findProfessionalsDescription",
        to: "/workers",
      },
    ],
  },
  {
    id: "providers",
    labelKey: "forProviders",
    items: [
      {
        labelKey: "becomeProvider",
        descriptionKey: "becomeProviderDescription",
        to: "/auth/register",
      },
      {
        labelKey: "providerBenefits",
        descriptionKey: "providerBenefitsDescription",
        to: "/#for-providers",
      },
    ],
  },
  {
    id: "about",
    labelKey: "about",
    items: [
      {
        labelKey: "aboutLoknibo",
        descriptionKey: "aboutLokniboDescription",
        to: "/#about",
      },
      {
        labelKey: "whyLoknibo",
        descriptionKey: "whyLokniboDescription",
        to: "/#why-loknibo",
      },
    ],
  },
];

export function PublicNavigation() {
  const { t } = useTranslation("navigation");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background">
      <div className="site-container flex min-h-16 items-center justify-between gap-4 lg:min-h-18">
        <LokniboBrand />
        <DesktopNavigation ready={ready} />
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

function DesktopNavigation({ ready }: { ready: boolean }) {
  const { t } = useTranslation("navigation");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!activeMenu) {
      return;
    }

    const closeOutside = (event: PointerEvent) => {
      if (!navigationRef.current?.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    };
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveMenu(null);
        triggerRefs.current[activeMenu]?.focus();
      }
    };
    const closeOnFocusOutside = (event: FocusEvent) => {
      if (!navigationRef.current?.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    };

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeWithEscape);
    document.addEventListener("focusin", closeOnFocusOutside);

    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeWithEscape);
      document.removeEventListener("focusin", closeOnFocusOutside);
    };
  }, [activeMenu]);

  return (
    <nav
      aria-label={t("primary")}
      className="relative hidden lg:block"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") {
          setActiveMenu(null);
        }
      }}
      ref={navigationRef}
    >
      <ul className="flex items-center">
        {navigationGroups.map((group, index) => (
          <li key={group.id}>
            {index === 1 && (
              <LocalizedLink
                className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
                to="/#how-it-works"
              >
                {t("public.howItWorks")}
              </LocalizedLink>
            )}
            <span className="relative inline-flex">
              <button
                aria-controls={`desktop-${group.id}-menu`}
                aria-expanded={activeMenu === group.id}
                className="nav-link inline-flex gap-1.5 text-foreground hover:bg-muted"
                disabled={!ready}
                onClick={() => setActiveMenu(group.id)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActiveMenu(group.id);
                    requestAnimationFrame(() => {
                      document
                        .getElementById(`desktop-${group.id}-menu`)
                        ?.querySelector<HTMLAnchorElement>("a")
                        ?.focus();
                    });
                  }
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    setActiveMenu(group.id);
                  }
                }}
                ref={(element) => {
                  triggerRefs.current[group.id] = element;
                }}
                type="button"
              >
                {t(`public.${group.labelKey}`)}
                <HugeiconsIcon
                  aria-hidden="true"
                  className={`size-3.5 transition-transform ${activeMenu === group.id ? "rotate-180" : ""}`}
                  icon={ArrowDown01Icon}
                />
              </button>
              <AnimatePresence>
                {activeMenu === group.id && (
                  <motion.div
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="absolute top-full left-0 z-50 w-[22rem] origin-top-left rounded-lg border border-border bg-popover p-1.5 shadow-md"
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -4, scale: reduceMotion ? 1 : 0.98 }}
                    id={`desktop-${group.id}-menu`}
                    initial={{
                      opacity: 0,
                      y: reduceMotion ? 0 : -4,
                      scale: reduceMotion ? 1 : 0.98,
                    }}
                    transition={{
                      duration: reduceMotion ? 0.01 : 0.18,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  >
                    <DesktopSubmenu group={group} onNavigate={() => setActiveMenu(null)} />
                  </motion.div>
                )}
              </AnimatePresence>
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function DesktopSubmenu({ group, onNavigate }: { group: NavigationGroup; onNavigate: () => void }) {
  const { t } = useTranslation("navigation");

  return (
    <ul aria-label={t(`public.${group.labelKey}`)} className="grid gap-1">
      {group.items.map((item) => (
        <li key={item.labelKey}>
          <LocalizedLink
            className="flex items-start gap-3 rounded-md px-3 py-3 text-sm hover:bg-muted focus:bg-muted"
            onClick={onNavigate}
            to={item.to}
          >
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-primary">
              <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} />
            </span>
            <span className="min-w-0">
              <span className="block font-medium text-foreground">
                {t(`public.items.${item.labelKey}`)}
              </span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                {t(`public.items.${item.descriptionKey}`)}
              </span>
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ul>
  );
}

function MobileNavigation({ ready }: { ready: boolean }) {
  const [open, setOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<NavigationGroup | null>(null);
  const [direction, setDirection] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusBack = useRef<HTMLButtonElement>(null);
  const returnFocusId = useRef<string | null>(null);
  const reduceMotion = useReducedMotion();
  const { t } = useTranslation("navigation");

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOutside = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveGroup(null);
      }
    };
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setActiveGroup(null);
        triggerRef.current?.focus();
      }
    };
    const closeOnFocusOutside = (event: FocusEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveGroup(null);
      }
    };

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeWithEscape);
    document.addEventListener("focusin", closeOnFocusOutside);

    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeWithEscape);
      document.removeEventListener("focusin", closeOnFocusOutside);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (activeGroup) {
      focusBack.current?.focus();
      return;
    }

    if (returnFocusId.current) {
      document.getElementById(returnFocusId.current)?.focus();
      returnFocusId.current = null;
    }
  }, [activeGroup, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const closeMenu = () => {
    setOpen(false);
    setActiveGroup(null);
  };

  const openGroup = (group: NavigationGroup) => {
    setDirection(1);
    returnFocusId.current = `mobile-nav-${group.id}`;
    setActiveGroup(group);
  };

  const closeGroup = () => {
    setDirection(-1);
    setActiveGroup(null);
  };

  return (
    <div className="relative lg:hidden" ref={containerRef}>
      <button
        aria-expanded={open}
        aria-label={open ? t("public.closeMenu") : t("public.openMenu")}
        className={buttonVariants({ size: "icon", variant: "outline" })}
        disabled={!ready}
        onClick={() => {
          setOpen((currentOpen) => !currentOpen);
          setActiveGroup(null);
        }}
        ref={triggerRef}
        type="button"
      >
        <Hamburger open={open} reduceMotion={Boolean(reduceMotion)} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="fixed inset-x-0 top-16 bottom-0 z-50 origin-top overflow-hidden border-t border-border bg-background"
            exit={{ opacity: 0, y: reduceMotion ? 0 : -5, scale: reduceMotion ? 1 : 0.995 }}
            id="mobile-navigation-panel"
            initial={{ opacity: 0, y: reduceMotion ? 0 : -5, scale: reduceMotion ? 1 : 0.995 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.18, ease: [0.23, 1, 0.32, 1] }}
          >
            <nav aria-label={t("primary")} className="h-full overflow-y-auto p-3">
              <AnimatePresence custom={direction} initial={false} mode="popLayout">
                {activeGroup ? (
                  <motion.div
                    animate={{ opacity: 1, x: 0 }}
                    className="flex h-full flex-col"
                    exit={{ opacity: 0, x: reduceMotion ? 0 : -12 * direction }}
                    initial={{ opacity: 0, x: reduceMotion ? 0 : 12 * direction }}
                    key={activeGroup.id}
                    transition={{
                      duration: reduceMotion ? 0.01 : 0.18,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  >
                    <button
                      className="mb-2 inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                      onClick={closeGroup}
                      ref={focusBack}
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} />
                      {t("public.back")}
                    </button>
                    <p className="px-3 py-2 text-base font-semibold">
                      {t(`public.${activeGroup.labelKey}`)}
                    </p>
                    <ul aria-label={t("public.submenu")} className="grid gap-1">
                      {activeGroup.items.map((item) => (
                        <li key={item.labelKey}>
                          <LocalizedLink
                            className="flex min-h-14 items-center justify-between gap-4 rounded-md px-3 py-2.5 hover:bg-muted"
                            onClick={closeMenu}
                            to={item.to}
                          >
                            <span>
                              <span className="block font-medium">
                                {t(`public.items.${item.labelKey}`)}
                              </span>
                              <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                                {t(`public.items.${item.descriptionKey}`)}
                              </span>
                            </span>
                            <HugeiconsIcon
                              aria-hidden="true"
                              className="shrink-0 text-muted-foreground"
                              icon={ArrowRight01Icon}
                            />
                          </LocalizedLink>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ opacity: 1, x: 0 }}
                    className="flex h-full flex-col"
                    exit={{ opacity: 0, x: reduceMotion ? 0 : -12 * direction }}
                    initial={{ opacity: 0, x: reduceMotion ? 0 : 12 * direction }}
                    key="main"
                    transition={{
                      duration: reduceMotion ? 0.01 : 0.18,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  >
                    <ul className="grid gap-1">
                      {navigationGroups.map((group, index) => (
                        <li key={group.id}>
                          {index === 1 && (
                            <LocalizedLink
                              className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium hover:bg-muted"
                              onClick={closeMenu}
                              to="/#how-it-works"
                            >
                              {t("public.howItWorks")}
                            </LocalizedLink>
                          )}
                          <button
                            aria-expanded={false}
                            aria-haspopup="true"
                            className="flex min-h-11 w-full items-center justify-between rounded-md px-3 text-start text-sm font-medium hover:bg-muted"
                            id={`mobile-nav-${group.id}`}
                            onClick={() => openGroup(group)}
                            type="button"
                          >
                            {t(`public.${group.labelKey}`)}
                            <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} />
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto grid grid-cols-2 gap-2 border-t border-border px-1 pt-3">
                      <LocalizedLink
                        className={buttonVariants({ variant: "outline" })}
                        onClick={closeMenu}
                        to="/auth/login"
                      >
                        {t("public.login")}
                      </LocalizedLink>
                      <LocalizedLink
                        className={buttonVariants()}
                        onClick={closeMenu}
                        to="/auth/register"
                      >
                        {t("public.getStarted")}
                      </LocalizedLink>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Hamburger({ open, reduceMotion }: { open: boolean; reduceMotion: boolean }) {
  const transition = {
    duration: reduceMotion ? 0.01 : 0.16,
    ease: [0.77, 0, 0.175, 1] as const,
  };

  return (
    <span aria-hidden="true" className="relative block size-4">
      <motion.span
        animate={{ y: open ? 7 : 3, rotate: open ? 45 : 0 }}
        className="absolute left-0 top-0 h-0.5 w-4 rounded-full bg-current"
        transition={transition}
      />
      <motion.span
        animate={{ opacity: open ? 0 : 1 }}
        className="absolute left-0 top-[7px] h-0.5 w-4 rounded-full bg-current"
        transition={transition}
      />
      <motion.span
        animate={{ y: open ? 7 : 11, rotate: open ? -45 : 0 }}
        className="absolute left-0 top-0 h-0.5 w-4 rounded-full bg-current"
        transition={transition}
      />
    </span>
  );
}
