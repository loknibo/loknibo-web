import { useState } from "react";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Icon } from "@/components/ui/icon";

import type { AuthMethod } from "../types";

import { GoogleMark } from "./google-auth-button";

type AuthOtherOptionsProps = {
  disabled?: boolean;
  onSelect: (method: AuthMethod) => void;
  primaryMethod: AuthMethod;
  purpose: "login" | "register";
};

const orderedMethods = ["google", "phone", "email"] as const;

export function AuthOtherOptions({
  disabled = false,
  onSelect,
  primaryMethod,
  purpose,
}: AuthOtherOptionsProps) {
  const { t } = useTranslation("auth");
  const [open, setOpen] = useState(false);
  const [lastPrimaryMethod, setLastPrimaryMethod] = useState(primaryMethod);

  // Collapse the options when the primary method changes so choices left open
  // for a previous method are not shown after the user switches sign-in method.
  if (primaryMethod !== lastPrimaryMethod) {
    setLastPrimaryMethod(primaryMethod);
    setOpen(false);
  }

  return (
    <Collapsible disabled={disabled} onOpenChange={setOpen} open={open}>
      <CollapsibleTrigger className="inline-flex min-h-9 w-full items-center justify-center gap-1 rounded-full text-sm outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-panel-open:[&_svg]:rotate-180 text-center text-muted-foreground">
        <span>{t(`${purpose}.otherOptions`)}</span>
        <Icon icon={ArrowDown01Icon} size={18} />
      </CollapsibleTrigger>
      <CollapsiblePanel className="pt-4">
        <div className="grid gap-2">
          {orderedMethods.map((method) => {
            if (method === primaryMethod) {
              return null;
            }

            const label =
              method === "google"
                ? t(`${purpose}.google`)
                : method === "phone"
                  ? t(`${purpose}.usePhone`)
                  : t(`${purpose}.useEmail`);

            return (
              <Button
                className="w-full"
                disabled={disabled}
                key={method}
                onClick={() => onSelect(method)}
                type="button"
                variant="outline"
              >
                {method === "google" && <GoogleMark />}
                {label}
              </Button>
            );
          })}
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
