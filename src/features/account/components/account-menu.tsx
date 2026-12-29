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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/features/auth/hooks/use-auth-navigation";

export function AccountMenu() {
  const { t } = useTranslation("navigation");
  const logout = useLogout();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{t("app.account")}</DropdownMenuLabel>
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
