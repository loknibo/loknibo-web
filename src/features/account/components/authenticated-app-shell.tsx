import {
  ArrowDown01Icon,
  BriefcaseBusinessIcon,
  DashboardSquare02Icon,
  Settings01Icon,
  User02Icon,
  UserAccountIcon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/common/language-switcher";
import { LocalizedLink, type LocalizedLinkPath } from "@/components/common/localized-link";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { stripLocalePrefix } from "@/i18n/locale-utils";
import { cn } from "@/lib/utils";

type NavigationItem = {
  children?: readonly NavigationItem[];
  href?: LocalizedLinkPath;
  icon: IconSvgElement;
  label: NavigationLabel;
};

type NavigationLabel =
  | "account"
  | "accountDetails"
  | "clientMode"
  | "findWorkMode"
  | "overview"
  | "profile"
  | "settings";

const workspaceItems = [
  {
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

const accountItem = {
  children: [
    {
      href: "/account",
      icon: UserAccountIcon,
      label: "accountDetails",
    },
    {
      href: "/profile",
      icon: UserCircleIcon,
      label: "profile",
    },
    {
      href: "/settings",
      icon: Settings01Icon,
      label: "settings",
    },
  ],
  icon: UserAccountIcon,
  label: "account",
} as const satisfies NavigationItem;

function isCurrentPath(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

function NavigationLink({
  item,
  nested = false,
  pathname,
}: {
  item: NavigationItem;
  nested?: boolean;
  pathname: string;
}) {
  const { t } = useTranslation("navigation");
  const label = t(`app.${item.label}`);
  const active = item.href ? isCurrentPath(pathname, item.href) : false;
  const LinkComponent = nested ? SidebarMenuSubButton : SidebarMenuButton;

  return (
    <LinkComponent
      aria-current={active ? "page" : undefined}
      isActive={active}
      render={item.href ? <LocalizedLink to={item.href} /> : undefined}
      tooltip={nested ? undefined : label}
    >
      {!nested && <HugeiconsIcon aria-hidden="true" icon={item.icon} />}
      <span>{label}</span>
    </LinkComponent>
  );
}

function AccountNavigation({ pathname }: { pathname: string }) {
  const { t } = useTranslation("navigation");
  const { isMobile, setOpen, state } = useSidebar();
  const [submenuOpen, setSubmenuOpen] = useState(true);
  const label = t("app.account");
  const sidebarExpanded = isMobile || state === "expanded";
  const expanded = sidebarExpanded && submenuOpen;
  const active =
    accountItem.children?.some((item) => item.href && isCurrentPath(pathname, item.href)) ?? false;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        aria-expanded={expanded}
        isActive={active}
        onClick={() => {
          if (!isMobile && state === "collapsed") {
            setOpen(true);
            setSubmenuOpen(true);
            return;
          }

          setSubmenuOpen((isOpen) => !isOpen);
        }}
        tooltip={label}
        type="button"
      >
        <HugeiconsIcon aria-hidden="true" icon={accountItem.icon} />
        <span>{label}</span>
        <HugeiconsIcon
          aria-hidden="true"
          className="ms-auto transition-transform data-[expanded=true]:rotate-180 group-data-[collapsible=icon]:hidden"
          data-expanded={expanded}
          icon={ArrowDown01Icon}
        />
      </SidebarMenuButton>
      {expanded && (
        <SidebarMenuSub>
          {accountItem.children?.map((item) => (
            <SidebarMenuSubItem key={item.label}>
              <NavigationLink item={item} nested pathname={pathname} />
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  );
}

function ApplicationSidebar() {
  const { t } = useTranslation(["common", "navigation"]);
  const pathname = stripLocalePrefix(
    useRouterState({ select: (routerState) => routerState.location.pathname }),
  );

  return (
    <Sidebar
      collapsible="icon"
      mobileDescription={t("navigation:app.navigationDescription")}
      mobileTitle={t("navigation:app.navigationTitle")}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<LocalizedLink to="/app" />}
              size="lg"
              tooltip={t("navigation:app.home")}
            >
              <span
                aria-hidden="true"
                className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary font-semibold text-primary-foreground"
              >
                L
              </span>
              <span className="font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
                {t("common:brand")}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent aria-label={t("navigation:app.navigation")} role="navigation">
        <SidebarGroup>
          <SidebarGroupLabel>{t("navigation:app.workspace")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {workspaceItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <NavigationLink item={item} pathname={pathname} />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>{t("navigation:app.settingsGroup")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <AccountNavigation pathname={pathname} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              aria-current={isCurrentPath(pathname, "/account") ? "page" : undefined}
              isActive={isCurrentPath(pathname, "/account")}
              render={<LocalizedLink to="/account" />}
              tooltip={t("navigation:app.account")}
            >
              <HugeiconsIcon aria-hidden="true" icon={UserAccountIcon} />
              <span>{t("navigation:app.account")}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function WorkspaceModeSwitch() {
  const { t } = useTranslation("navigation");
  const pathname = stripLocalePrefix(
    useRouterState({ select: (routerState) => routerState.location.pathname }),
  );
  const modes = [
    {
      href: "/app/client",
      icon: User02Icon,
      label: t("app.clientMode"),
      shortLabel: t("app.clientModeShort"),
    },
    {
      href: "/app/find-work",
      icon: BriefcaseBusinessIcon,
      label: t("app.findWorkMode"),
      shortLabel: t("app.findWorkModeShort"),
    },
  ] as const;

  return (
    <nav
      aria-label={t("app.switchMode")}
      className="flex rounded-xl border border-border/80 bg-muted/60 p-0.5"
    >
      {modes.map((mode) => {
        const active = isCurrentPath(pathname, mode.href);

        return (
          <LocalizedLink
            aria-label={mode.label}
            aria-current={active ? "page" : undefined}
            className={cn(
              buttonVariants({ size: "sm", variant: active ? "secondary" : "ghost" }),
              "min-h-9 px-2.5 text-xs sm:px-3 sm:text-sm",
            )}
            key={mode.href}
            to={mode.href}
          >
            <HugeiconsIcon aria-hidden="true" icon={mode.icon} />
            <span aria-hidden="true" className="hidden min-[375px]:inline">
              {mode.shortLabel}
            </span>
          </LocalizedLink>
        );
      })}
    </nav>
  );
}

export function AuthenticatedAppShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation("navigation");

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={false}>
        <ApplicationSidebar />
        <SidebarInset id="main-content">
          <a className="skip-link" href="#main-content">
            {t("app.skipToContent")}
          </a>
          <header className="sticky top-0 z-20 border-b border-border/80 bg-background/95 backdrop-blur-sm">
            <div className="flex min-h-16 items-center justify-between gap-2 px-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger
                  aria-label={t("app.toggleSidebar")}
                  className="shrink-0"
                  type="button"
                />
                <WorkspaceModeSwitch />
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <LanguageSwitcher />
                <ThemeToggle />
              </div>
            </div>
          </header>
          <div className="min-w-0 flex-1">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
