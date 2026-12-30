import { useState } from "react";

import { CheckmarkCircle02Icon, Store01Icon, UserSearch01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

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
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { toastManager } from "@/components/ui/toast";
import { useSwitchWorkspace } from "@/features/account/hooks/use-switch-workspace";
import { type AccountMode, getSupportedModes } from "@/features/auth/authorization";
import { authService } from "@/features/auth/services/mock-auth-service";

const modeMeta: Record<
  AccountMode,
  {
    icon: IconSvgElement;
    nameKey: "seekerName" | "providerName";
    descriptionKey: "seekerDescription" | "providerDescription";
  }
> = {
  seeker: {
    icon: UserSearch01Icon,
    nameKey: "seekerName",
    descriptionKey: "seekerDescription",
  },
  provider: {
    icon: Store01Icon,
    nameKey: "providerName",
    descriptionKey: "providerDescription",
  },
};

// The account's "Your workspace" control. Mode switching lives here, never in
// the application header. It reflects the account's supported modes (active and
// supported are distinct), confirms before switching, and delegates the actual
// switch to the session boundary so account data is preserved.
export function WorkspaceSection() {
  const { t } = useTranslation("seeker");
  const switchWorkspace = useSwitchWorkspace();
  const session = authService.getStoredSession();
  const [pendingMode, setPendingMode] = useState<AccountMode | null>(null);
  const [isSwitching, setIsSwitching] = useState(false);

  if (!session) {
    return null;
  }

  const activeMode = session.user.mode;
  const supportedModes = getSupportedModes(session);

  // With only one supported mode there is nothing to switch between.
  if (supportedModes.length < 2) {
    return null;
  }

  const confirmSwitch = async () => {
    if (!pendingMode) {
      return;
    }

    setIsSwitching(true);
    try {
      await switchWorkspace(pendingMode);
    } catch {
      toastManager.add({ title: t("workspace.switchError"), type: "error" });
      setIsSwitching(false);
      setPendingMode(null);
    }
  };

  return (
    <section aria-labelledby="workspace-heading" className="mt-8">
      <div className="mb-3">
        <h2 className="text-lg font-semibold tracking-tight" id="workspace-heading">
          {t("workspace.title")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("workspace.description")}</p>
      </div>

      <Card className="gap-0 py-0">
        <ul className="divide-y divide-border">
          {supportedModes.map((mode) => {
            const meta = modeMeta[mode];
            const isActive = mode === activeMode;

            return (
              <li className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6" key={mode}>
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-brand-soft/40 text-brand-primary"
                  >
                    <Icon icon={meta.icon} />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-medium">
                      {t(`workspace.${meta.nameKey}`)}
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success-foreground">
                          <Icon
                            aria-hidden="true"
                            className="size-3.5"
                            icon={CheckmarkCircle02Icon}
                          />
                          {t("workspace.currentBadge")}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {t(`workspace.${meta.descriptionKey}`)}
                    </p>
                  </div>
                </div>
                {isActive ? null : (
                  <Button
                    className="shrink-0"
                    onClick={() => setPendingMode(mode)}
                    size="sm"
                    variant="outline"
                  >
                    {t("workspace.switchAction")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <AlertDialog
        onOpenChange={(open) => {
          if (!open && !isSwitching) {
            setPendingMode(null);
          }
        }}
        open={pendingMode !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("workspace.confirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("workspace.confirmDescription", {
                mode: pendingMode ? t(`workspace.${modeMeta[pendingMode].nameKey}`) : "",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSwitching}>
              {t("workspace.confirmCancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              isLoading={isSwitching}
              onClick={(event) => {
                event.preventDefault();
                void confirmSwitch();
              }}
            >
              {t("workspace.confirmAction")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
