import { useState } from "react";

import { Store01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useSwitchWorkspace } from "@/features/account/hooks/use-switch-workspace";
import { getSupportedModes } from "@/features/auth/authorization";
import { authService } from "@/features/auth/services/mock-auth-service";

// The provider workspace is out of scope for the current milestone. Rather than
// pretend a dashboard exists, provider-mode accounts land on an honest
// coming-soon state. Accounts that also support the seeker workspace can switch
// into it from here; switching is a real mode change, not just a link (a link
// alone would be bounced straight back by the seeker route guard).
export function ProviderComingSoonPage() {
  const { t } = useTranslation("seeker");
  const switchWorkspace = useSwitchWorkspace();
  const [isSwitching, setIsSwitching] = useState(false);
  const session = authService.getStoredSession();
  const canUseSeeker = session ? getSupportedModes(session).includes("seeker") : false;

  const handleSwitch = async () => {
    setIsSwitching(true);
    try {
      await switchWorkspace("seeker");
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <section className="mx-auto flex min-h-[60svh] w-full max-w-2xl flex-col items-center justify-center gap-6 px-5 py-16 text-center sm:px-6">
      <span
        aria-hidden="true"
        className="grid size-14 place-items-center rounded-2xl border border-border bg-brand-soft/40 text-brand-primary"
      >
        <Icon icon={Store01Icon} />
      </span>
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("provider.comingSoonTitle")}
        </h1>
        <p className="mx-auto max-w-prose text-sm leading-6 text-muted-foreground sm:text-base">
          {t("provider.comingSoonBody")}
        </p>
      </div>
      {canUseSeeker ? (
        <Button isLoading={isSwitching} onClick={handleSwitch} variant="outline">
          {t("provider.backToSeeker")}
        </Button>
      ) : null}
    </section>
  );
}
