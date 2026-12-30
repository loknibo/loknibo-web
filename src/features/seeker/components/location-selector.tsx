import { type FormEvent, useId, useState } from "react";

import { Location01Icon } from "@hugeicons/core-free-icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useSeekerLocation } from "../location/seeker-location-context";

// The home service-location control. Opening it lets the seeker use their saved
// address or type a different area. Changing it only updates discovery results;
// it never writes back to the saved address.
export function LocationSelector() {
  const { t } = useTranslation("seeker");
  const { location, savedLabel, setManualLocation, selectSavedLocation } = useSeekerLocation();
  const [open, setOpen] = useState(false);
  const [manual, setManual] = useState("");
  const inputId = useId();

  const applyManual = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = manual.trim();
    if (!trimmed) {
      return;
    }
    setManualLocation(trimmed);
    setManual("");
    setOpen(false);
  };

  const applySaved = () => {
    selectSavedLocation();
    setOpen(false);
  };

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger
        render={
          <Button className="h-auto gap-1.5 px-2 py-1" size="sm" type="button" variant="ghost" />
        }
      >
        <Icon aria-hidden="true" className="text-brand-primary" icon={Location01Icon} />
        <span className="font-medium text-foreground">
          {location?.label ?? t("home.locationUnset")}
        </span>
        <span className="text-xs text-muted-foreground">{t("home.locationChange")}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("location.dialogTitle")}</DialogTitle>
          <DialogDescription>{t("location.dialogDescription")}</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          {savedLabel ? (
            <Button
              className="w-full justify-start"
              onClick={applySaved}
              type="button"
              variant="outline"
            >
              <Icon aria-hidden="true" icon={Location01Icon} />
              <span className="truncate">
                {t("location.useSavedAddress")} · {savedLabel}
              </span>
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">{t("location.noSavedAddress")}</p>
          )}

          <form className="space-y-2" onSubmit={applyManual}>
            <Label htmlFor={inputId}>{t("location.manualLabel")}</Label>
            <Input
              id={inputId}
              onChange={(event) => setManual(event.target.value)}
              placeholder={t("location.manualPlaceholder")}
              value={manual}
            />
            <DialogFooter className="px-0">
              <DialogClose
                render={
                  <Button type="button" variant="ghost">
                    {t("location.cancel")}
                  </Button>
                }
              />
              <Button disabled={!manual.trim()} type="submit">
                {t("location.apply")}
              </Button>
            </DialogFooter>
          </form>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
