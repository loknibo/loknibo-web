import { useRouterState } from "@tanstack/react-router";

import {
  BriefcaseBusinessIcon,
  DashboardSquare02Icon,
  User02Icon,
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
import { useMediaQuery } from "@/hooks/use-media-query";
import { stripLocalePrefix } from "@/i18n/locale-utils";

type NavigationItem = {
  exact?: boolean;
  href: LocalizedLinkPath;
  icon: IconSvgElement;
  label: NavigationLabel;
};

type NavigationLabel = "clientMode" | "findWorkMode" | "overview";

const workspaceItems = [
  {
    exact: true,
    href: "/app",
    icon: DashboardSquare02Icon,
    label: "overview",
  },
  {
    href: "/app/client",
    icon: User02Icon,
    label: "clientMode",
  },
  {
    href: "/app/find-work",
    icon: BriefcaseBusinessIcon,
    label: "findWorkMode",
  },
] as const satisfies readonly NavigationItem[];

function isCurrentPath(pathname: string, href: string, exact = false) {
  if (exact) {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationLink({ item, pathname }: { item: NavigationItem; pathname: string }) {
  const { t } = useTranslation("navigation");
  const prefersReducedMotion = useReducedMotion();
  const label = t(`app.${item.label}`);
  const active = isCurrentPath(pathname, item.href, item.exact);

  return (
    <>
      {active ? (
        // A single shared indicator that glides between items via Motion's
        // layout animation; rendered on the non-clipping list item so it is
        // not cut off by the button's own overflow while it slides.
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1.5 -left-2 w-1.5 rounded-full bg-brand-primary group-data-[collapsible=icon]:hidden"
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
              render={<LocalizedLink to="/app" />}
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
          <SidebarGroupContent className="ps-2 group-data-[collapsible=icon]:ps-0">
            <SidebarMenu>
              {workspaceItems.map((item) => (
                <SidebarMenuItem key={item.label}>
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
