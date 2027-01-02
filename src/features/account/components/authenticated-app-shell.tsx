import { useRouterState } from "@tanstack/react-router";

import {
  Bookmark01Icon,
  BriefcaseBusinessIcon,
  Calendar03Icon,
  Compass01Icon,
  DashboardSquare02Icon,
  Home09Icon,
  PackageIcon,
  Settings01Icon,
  Task01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/common/language-switcher";
import { LocalizedLink, type LocalizedLinkPath } from "@/components/common/localized-link";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Icon } from "@/components/ui/icon";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AccountMenu } from "@/features/account/components/account-menu";
import type { AccountMode } from "@/features/auth/authorization";
import { workspacePathForMode } from "@/features/auth/authorization";
import { authService } from "@/features/auth/services/mock-auth-service";
import { useMediaQuery } from "@/hooks/use-media-query";
import { stripLocalePrefix } from "@/i18n/locale-utils";

type NavigationLabelKey =
  | "seeker.home"
  | "seeker.explore"
  | "seeker.requests"
  | "seeker.saved"
  | "provider.overview"
  | "provider.gigs"
  | "provider.requests"
  | "provider.jobs"
  | "provider.availability"
  | "provider.profile"
  | "provider.settings";

type NavigationItem = {
  exact?: boolean;
  href: LocalizedLinkPath;
  icon: IconSvgElement;
  // A key under the `navigation:app` namespace, resolved per render.
  labelKey: NavigationLabelKey;
};

const seekerItems = [
  {
    exact: true,
    href: "/seeker",
    icon: Home09Icon,
    labelKey: "seeker.home",
  },
  {
    href: "/seeker/categories",
    icon: Compass01Icon,
    labelKey: "seeker.explore",
  },
  {
    href: "/seeker/requests",
    icon: Task01Icon,
    labelKey: "seeker.requests",
  },
  {
    href: "/seeker/saved",
    icon: Bookmark01Icon,
    labelKey: "seeker.saved",
  },
] as const satisfies readonly NavigationItem[];

const providerItems = [
  {
    exact: true,
    href: "/provider",
    icon: DashboardSquare02Icon,
    labelKey: "provider.overview",
  },
  {
    href: "/provider/gigs",
    icon: PackageIcon,
    labelKey: "provider.gigs",
  },
  {
    href: "/provider/requests",
    icon: Task01Icon,
    labelKey: "provider.requests",
  },
  {
    href: "/provider/jobs",
    icon: BriefcaseBusinessIcon,
    labelKey: "provider.jobs",
  },
  {
    href: "/provider/availability",
    icon: Calendar03Icon,
    labelKey: "provider.availability",
  },
  {
    href: "/provider/profile",
    icon: UserCircleIcon,
    labelKey: "provider.profile",
  },
  {
    href: "/provider/settings",
    icon: Settings01Icon,
    labelKey: "provider.settings",
  },
] as const satisfies readonly NavigationItem[];

function navigationItemsForMode(mode: AccountMode): readonly NavigationItem[] {
  return mode === "provider" ? providerItems : seekerItems;
}

// The shell outlives seeker/provider navigation, so it reads the active mode
// from the session on each render. A full reload loses the in-memory router
// context but the stored session persists; default to the seeker workspace
// while it is briefly unavailable.
function useActiveMode(): AccountMode {
  return authService.getStoredSession()?.user.mode ?? "seeker";
}

function isCurrentPath(pathname: string, href: string, exact = false) {
  if (exact) {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationLink({ item, pathname }: { item: NavigationItem; pathname: string }) {
  const { t } = useTranslation("navigation");
  const prefersReducedMotion = useReducedMotion();
  const label = t(`app.${item.labelKey}`);
  const active = isCurrentPath(pathname, item.href, item.exact);

  return (
    <>
      {active ? (
        // A single shared indicator that glides between items via Motion's
        // layout animation; rendered on the non-clipping list item so it is
        // not cut off by the button's own overflow while it slides.
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-2 -left-2 w-1 rounded-r-full bg-brand-primary group-data-[collapsible=icon]:hidden"
          layoutId="workspace-active-indicator"
          transition={
            prefersReducedMotion ? { duration: 0 } : { duration: 0.32, ease: [0.23, 1, 0.32, 1] }
          }
        />
      ) : null}
      <SidebarMenuButton
        aria-current={active ? "page" : undefined}
        isActive={active}
        render={<LocalizedLink to={item.href} />}
        tooltip={label}
      >
        <Icon aria-hidden="true" icon={item.icon} />
        <span className="text-[13.5px]">{label}</span>
      </SidebarMenuButton>
    </>
  );
}

function ApplicationSidebar() {
  const { t } = useTranslation(["common", "navigation"]);
  const activeMode = useActiveMode();
  const navigationItems = navigationItemsForMode(activeMode);
  const pathname = stripLocalePrefix(
    useRouterState({ select: (routerState) => routerState.location.pathname }),
  );

  return (
    <Sidebar
      className="ps-0 group-data-[collapsible=icon]:ps-2"
      collapsible="icon"
      mobileDescription={t("navigation:app.navigationDescription")}
      mobileTitle={t("navigation:app.navigationTitle")}
      variant="inset"
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="text-sidebar-foreground"
              render={<LocalizedLink to={workspacePathForMode(activeMode)} />}
              size="lg"
            >
              <span
                aria-hidden="true"
                className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary font-semibold text-primary-foreground"
              >
                L
              </span>
              <span className="font-semibold tracking-tight">{t("common:brand")}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent aria-label={t("navigation:app.navigation")} role="navigation">
        <SidebarGroup>
          <SidebarGroupLabel className="ps-2 group-data-[collapsible=icon]:ps-0">
            {t("navigation:app.workspace")}
          </SidebarGroupLabel>
          <SidebarGroupContent className="ps-2">
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.labelKey}>
                  <NavigationLink item={item} pathname={pathname} />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

// The docked sidebar is driven by the viewport, not by the user: expanded on
// large screens and an icon-only rail on medium screens. Ignoring open-change
// requests prevents the keyboard shortcut from fighting the responsive state
// while the mobile drawer keeps its own separate state.
function ignoreSidebarOpenChange() {
  // Intentionally empty: the open state is controlled by the viewport below.
}

export function AuthenticatedAppShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation("navigation");
  // Expanded from Tailwind's `lg` breakpoint up; collapsed to an icon rail
  // between `sm` and `lg`.
  const isWideViewport = useMediaQuery("(min-width: 1024px)");

  return (
    <TooltipProvider>
      <SidebarProvider onOpenChange={ignoreSidebarOpenChange} open={isWideViewport}>
        <ApplicationSidebar />
        <SidebarInset id="main-content">
          <a className="skip-link" href="#main-content">
            {t("app.skipToContent")}
          </a>
          <header className="sticky top-0 z-20 border-b border-border/80 bg-background/95 backdrop-blur-sm sm:rounded-t-xl">
            <div className="flex min-h-16 items-center justify-between gap-2 px-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger
                  aria-label={t("app.toggleSidebar")}
                  className="shrink-0 sm:hidden"
                  type="button"
                />
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <LanguageSwitcher />
                <ThemeToggle />
                <AccountMenu />
              </div>
            </div>
          </header>
          <div className="min-w-0 flex-1">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
