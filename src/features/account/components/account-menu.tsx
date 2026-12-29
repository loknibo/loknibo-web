import { useState } from "react";

import { Logout01Icon, Settings01Icon, UserCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { LocalizedLink } from "@/components/common/localized-link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MarqueeText } from "@/components/ui/marquee-text";
import { useLogout } from "@/features/auth/hooks/use-auth-navigation";
import { authService } from "@/features/auth/services/mock-auth-service";

export function AccountMenu() {
  const { t } = useTranslation("navigation");
  const logout = useLogout();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  // The route guard above this component already requires an authenticated
  // session, so an identity is only ever absent for an instant during logout
  // or after a full page reload (this mock boundary keeps it in memory only,
  // never in storage, so it never reaches local storage, logs, or analytics).
  const identity = authService.getCurrentIdentity();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
      setConfirmOpen(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button aria-label={t("app.accountMenu")} size="icon" type="button" variant="outline" />
          }
        >
          <HugeiconsIcon aria-hidden="true" icon={UserCircleIcon} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          {identity && (
            <>
              <div className="flex min-w-0 flex-col gap-0.5 px-3 py-2.5">
                <span className="sr-only">{t("app.account")}</span>
                <MarqueeText
                  className="text-sm font-semibold text-foreground"
                  text={identity.name}
                />
                <MarqueeText className="text-xs text-muted-foreground" text={identity.identifier} />
              </div>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuGroup>
            <DropdownMenuItem render={<LocalizedLink to="/profile" />}>
              <HugeiconsIcon aria-hidden="true" icon={UserCircleIcon} />
              <span>{t("app.profile")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem render={<LocalizedLink to="/settings" />}>
              <HugeiconsIcon aria-hidden="true" icon={Settings01Icon} />
              <span>{t("app.settings")}</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setConfirmOpen(true)} variant="destructive">
            <HugeiconsIcon aria-hidden="true" icon={Logout01Icon} />
            <span>{t("app.logout")}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog onOpenChange={setConfirmOpen} open={confirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("app.logoutConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("app.logoutConfirmDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoggingOut}>
              {t("app.logoutConfirmCancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              isLoading={isLoggingOut}
              onClick={(event) => {
                event.preventDefault();
                void handleLogout();
              }}
              variant="destructive"
            >
              {t("app.logout")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
