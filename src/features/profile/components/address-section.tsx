import { useEffect, useState } from "react";

import { Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { APIProvider } from "@vis.gl/react-google-maps";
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
import { Icon } from "@/components/ui/icon";
import { toastManager } from "@/components/ui/toast";
import { LocationMap } from "@/features/location/maps/components/location-map";
import { BANGLADESH_REGION_CODE, mapsLanguageForLocale } from "@/features/location/maps/config";
import { useMapsKey } from "@/features/location/maps/use-maps-key";
import { useLocale } from "@/i18n/use-locale";

import { useRemoveAddress } from "../hooks/use-profile";
import type { ProfileAddress } from "../types";

import { AddressEditorDialog } from "./address-editor-dialog";
import { ProfileFieldRow } from "./profile-field-row";

type AddressSectionProps = {
  address: ProfileAddress | null;
};

export function AddressSection({ address }: AddressSectionProps) {
  const { t } = useTranslation("profile");
  const locale = useLocale();
  const removeAddress = useRemoveAddress();

  const mapsKey = useMapsKey();
  const mapsLanguage = mapsLanguageForLocale(locale);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const mapsEnabled = Boolean(mapsKey) && mounted;

  const [editorOpen, setEditorOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);

  const handleRemove = async () => {
    if (removeAddress.isPending) {
      return;
    }
    try {
      await removeAddress.mutateAsync();
      toastManager.add({ title: t("settings.address.toast.addressRemoved"), type: "success" });
      setRemoveOpen(false);
    } catch {
      toastManager.add({ title: t("settings.address.errors.remove"), type: "error" });
    }
  };

  return (
    <>
      <ProfileFieldRow
        description={t("settings.address.description")}
        footer={
          address ? (
            <AddressSummary
              address={address}
              mapsEnabled={mapsEnabled}
              mapsKey={mapsKey}
              mapsLanguage={mapsLanguage}
            />
          ) : (
            <p className="text-sm text-muted-foreground">{t("settings.address.empty")}</p>
          )
        }
        label={t("settings.address.label")}
      >
        {address ? (
          <div className="flex items-center gap-1">
            <Button
              aria-label={t("settings.address.edit")}
              className="text-muted-foreground"
              onClick={() => setEditorOpen(true)}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <Icon aria-hidden="true" icon={PencilEdit02Icon} />
            </Button>
            <Button
              aria-label={t("settings.address.remove")}
              className="text-muted-foreground hover:text-destructive"
              onClick={() => setRemoveOpen(true)}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <Icon aria-hidden="true" icon={Delete02Icon} />
            </Button>
          </div>
        ) : (
          <Button onClick={() => setEditorOpen(true)} type="button" variant="outline">
            {t("settings.address.add")}
          </Button>
        )}
      </ProfileFieldRow>

      <AddressEditorDialog address={address} onOpenChange={setEditorOpen} open={editorOpen} />

      <AlertDialog onOpenChange={setRemoveOpen} open={removeOpen}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("settings.address.removeTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("settings.address.removeDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removeAddress.isPending}>
              {t("settings.address.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              isLoading={removeAddress.isPending}
              onClick={(event) => {
                event.preventDefault();
                void handleRemove();
              }}
              variant="destructive"
              size="default"
            >
              {removeAddress.isPending
                ? t("settings.address.removing")
                : t("settings.address.remove")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

type AddressSummaryProps = {
  address: ProfileAddress;
  mapsEnabled: boolean;
  mapsKey: string | null;
  mapsLanguage: string;
};

function AddressSummary({ address, mapsEnabled, mapsKey, mapsLanguage }: AddressSummaryProps) {
  const { t } = useTranslation("profile");

  const rows: Array<{ key: string; label: string; value: string }> = [];
  const push = (key: string, label: string, value: string | null) => {
    if (value) {
      rows.push({ key, label, value });
    }
  };

  push("housePlotNumber", t("settings.address.housePlotNumber"), address.housePlotNumber);
  push("roadNumber", t("settings.address.roadNumber"), address.roadNumber);
  push("area", t("settings.address.area"), address.area);
  push("city", t("settings.address.city"), address.city);
  push("postalCode", t("settings.address.postalCode"), address.postalCode);

  const geoPoint = address.geoPoint;

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-[auto_1fr]">
        {rows.map((row) => (
          <div className="grid gap-0.5 sm:col-span-2 sm:grid-cols-subgrid" key={row.key}>
            <dt className="text-xs text-muted-foreground sm:text-sm">{row.label}</dt>
            <dd className="text-sm font-medium wrap-break-word text-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>

      {geoPoint && mapsEnabled && mapsKey ? (
        <APIProvider apiKey={mapsKey} language={mapsLanguage} region={BANGLADESH_REGION_CODE}>
          <LocationMap
            ariaLabel={t("settings.address.mapPreviewLabel")}
            focus={{ lat: geoPoint.latitude, lng: geoPoint.longitude }}
            position={{ lat: geoPoint.latitude, lng: geoPoint.longitude }}
            readOnly
          />
        </APIProvider>
      ) : null}
    </div>
  );
}
