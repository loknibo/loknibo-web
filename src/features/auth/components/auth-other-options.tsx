import { useState } from "react";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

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
  const [disclosure, setDisclosure] = useState({ open: false, primaryMethod });
  const open = disclosure.primaryMethod === primaryMethod && disclosure.open;

  return (
    <Collapsible
      onOpenChange={(nextOpen) => setDisclosure({ open: nextOpen, primaryMethod })}
      open={open}
    >
      <CollapsibleTrigger
        disabled={disabled}
        render={
          <Button
            className="min-h-11 w-full text-muted-foreground"
            size="lg"
            type="button"
            variant="ghost"
          />
        }
      >
        <span>{t(`${purpose}.otherOptions`)}</span>
        <HugeiconsIcon
          aria-hidden="true"
          className="ms-auto transition-transform duration-200 group-data-[panel-open]/button:rotate-180 motion-reduce:transition-none"
          icon={ArrowDown01Icon}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-2">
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
      </CollapsibleContent>
    </Collapsible>
  );
}
