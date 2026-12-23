import { useState } from "react";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, useReducedMotion } from "motion/react";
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
  const reduceMotion = useReducedMotion();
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
            className="w-full text-muted-foreground px-0"
            size="lg"
            type="button"
            variant="link"
          />
        }
      >
        <span>{t(`${purpose}.otherOptions`)}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          aria-hidden="true"
          className="ms-auto"
          initial={false}
          transition={{
            duration: reduceMotion ? 0 : 0.2,
            ease: [0.23, 1, 0.32, 1],
          }}
        >
          <HugeiconsIcon icon={ArrowDown01Icon} />
        </motion.span>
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
