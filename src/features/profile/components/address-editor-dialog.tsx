import { useEffect, useId, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { APIProvider } from "@vis.gl/react-google-maps";
import { type UseFormRegisterReturn, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toastManager } from "@/components/ui/toast";
import { LocationSearch } from "@/features/location/maps/components/location-search";
import { MapPinEditor } from "@/features/location/maps/components/map-pin-editor";
import { BANGLADESH_REGION_CODE, mapsLanguageForLocale } from "@/features/location/maps/config";
import { useMapsKey } from "@/features/location/maps/use-maps-key";
import { useLocale } from "@/i18n/use-locale";

import { useUpdateAddress } from "../hooks/use-profile";
import {
  normalizeProfileAddress,
  type ProfileAddressFormValues,
  profileAddressSchema,
} from "../schemas";
import type { ProfileAddress } from "../types";

type AddressEditorDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  address: ProfileAddress | null;
};

type EditorSeed = {
  point: { lat: number; lng: number };
  address: string | null;
  placeId: string | null;
  key: string;
};

function toFormValues(address: ProfileAddress | null): ProfileAddressFormValues {
  return {
    housePlotNumber: address?.housePlotNumber ?? "",
    roadNumber: address?.roadNumber ?? "",
    area: address?.area ?? "",
    city: address?.city ?? "",
    postalCode: address?.postalCode ?? "",
    geoPoint: address?.geoPoint ?? null,
  };
}

function seedFromAddress(address: ProfileAddress | null): EditorSeed | null {
  if (!address?.geoPoint) {
    return null;
  }
  return {
    point: { lat: address.geoPoint.latitude, lng: address.geoPoint.longitude },
    address: address.geoPoint.address,
    placeId: address.geoPoint.placeId,
    key: "restored",
  };
}

export function AddressEditorDialog({ open, onOpenChange, address }: AddressEditorDialogProps) {
  const { t } = useTranslation("profile");
  const locale = useLocale();
  const updateAddress = useUpdateAddress();

  const formId = useId();
  const mapsKey = useMapsKey();
  const mapsLanguage = mapsLanguageForLocale(locale);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const mapsEnabled = Boolean(mapsKey) && mounted;

  const [seed, setSeed] = useState<EditorSeed | null>(() => seedFromAddress(address));
  const [saveError, setSaveError] = useState<string | null>(null);
  const seedCounter = useRef(0);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProfileAddressFormValues>({
    resolver: zodResolver(profileAddressSchema),
    defaultValues: toFormValues(address),
    mode: "onSubmit",
  });

  // Reset the draft whenever the dialog opens so a previous cancel is discarded
  // and an existing address is reloaded for editing.
  useEffect(() => {
    if (open) {
      reset(toFormValues(address));
      setSeed(seedFromAddress(address));
      setSaveError(null);
    }
  }, [open, address, reset]);

  // Literal keys keep i18next's type-safe `t()` happy while mapping Zod error
  // identifiers to translated copy.
  const validationMessages: Record<string, string> = {
    areaRequired: t("settings.address.validation.areaRequired"),
    areaTooShort: t("settings.address.validation.areaTooShort"),
    areaTooLong: t("settings.address.validation.areaTooLong"),
    cityRequired: t("settings.address.validation.cityRequired"),
    cityTooShort: t("settings.address.validation.cityTooShort"),
    cityTooLong: t("settings.address.validation.cityTooLong"),
    fieldTooLong: t("settings.address.validation.fieldTooLong"),
  };

  const resolveValidation = (id: unknown): string | undefined =>
    typeof id === "string" ? validationMessages[id] : undefined;

  const searchLabels = {
    placeholder: t("settings.address.search.placeholder"),
    loading: t("settings.address.search.loading"),
    empty: t("settings.address.search.empty"),
    error: t("settings.address.search.error"),
    detailsError: t("settings.address.search.detailsError"),
  };
  const mapLabels = {
    mapAriaLabel: t("settings.address.map.ariaLabel"),
    resolving: t("settings.address.map.resolving"),
    adjust: t("settings.address.map.adjust"),
  };

  const onValid = async (values: ProfileAddressFormValues) => {
    if (updateAddress.isPending) {
      return;
    }

    setSaveError(null);
    try {
      await updateAddress.mutateAsync(normalizeProfileAddress(values));
      toastManager.add({ title: t("settings.address.toast.addressUpdated"), type: "success" });
      onOpenChange(false);
    } catch {
      setSaveError(t("settings.address.errors.save"));
    }
  };

  const areaError = resolveValidation(errors.area?.message);
  const cityError = resolveValidation(errors.city?.message);
  const houseError = resolveValidation(errors.housePlotNumber?.message);
  const roadError = resolveValidation(errors.roadNumber?.message);
  const postalError = resolveValidation(errors.postalCode?.message);

  const maps =
    mapsEnabled && mapsKey ? (
      <APIProvider apiKey={mapsKey} language={mapsLanguage} region={BANGLADESH_REGION_CODE}>
        <div className="flex flex-col gap-4">
          <LocationSearch
            labels={searchLabels}
            language={mapsLanguage}
            onSelect={(place) => {
              seedCounter.current += 1;
              setValue("geoPoint", place, { shouldDirty: true });
              setSeed({
                point: { lat: place.latitude, lng: place.longitude },
                address: place.address,
                placeId: place.placeId,
                key: `search-${seedCounter.current}`,
              });
            }}
          />
          {seed ? (
            <MapPinEditor
              initialAddress={seed.address}
              initialPlaceId={seed.placeId}
              initialPoint={seed.point}
              key={seed.key}
              labels={mapLabels}
              language={mapsLanguage}
              onResolved={(point) => setValue("geoPoint", point, { shouldDirty: true })}
            />
          ) : null}
        </div>
      </APIProvider>
    ) : (
      <p className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        {t("settings.address.mapUnavailable")}
      </p>
    );

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("settings.address.dialogTitle")}</DialogTitle>
          <DialogDescription>{t("settings.address.dialogDescription")}</DialogDescription>
        </DialogHeader>

        <DialogBody>
          <form
            className="flex flex-col gap-4"
            id={formId}
            noValidate
            onSubmit={handleSubmit(onValid)}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <AddressField
                error={houseError}
                id={`${formId}-house`}
                label={t("settings.address.housePlotNumber")}
                optionalLabel={t("settings.address.optional")}
                register={register("housePlotNumber")}
              />
              <AddressField
                error={roadError}
                id={`${formId}-road`}
                label={t("settings.address.roadNumber")}
                optionalLabel={t("settings.address.optional")}
                register={register("roadNumber")}
              />
              <AddressField
                error={areaError}
                id={`${formId}-area`}
                label={t("settings.address.area")}
                register={register("area")}
                required
                requiredLabel={t("settings.address.required")}
              />
              <AddressField
                error={cityError}
                id={`${formId}-city`}
                label={t("settings.address.city")}
                register={register("city")}
                required
                requiredLabel={t("settings.address.required")}
              />
              <AddressField
                error={postalError}
                id={`${formId}-postal`}
                label={t("settings.address.postalCode")}
                optionalLabel={t("settings.address.optional")}
                register={register("postalCode")}
              />
            </div>

            {maps}

            {saveError ? (
              <p className="text-sm text-destructive" role="alert">
                {saveError}
              </p>
            ) : null}
          </form>
        </DialogBody>

        <DialogFooter>
          <Button
            className="w-full sm:w-auto"
            disabled={updateAddress.isPending}
            onClick={() => onOpenChange(false)}
            type="button"
            variant="outline"
          >
            {t("settings.address.cancel")}
          </Button>
          <Button
            className="w-full sm:w-auto"
            form={formId}
            isLoading={updateAddress.isPending}
            type="submit"
          >
            {updateAddress.isPending ? t("settings.address.saving") : t("settings.address.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type AddressFieldProps = {
  id: string;
  label: string;
  register: UseFormRegisterReturn;
  error?: string;
  required?: boolean;
  requiredLabel?: string;
  optionalLabel?: string;
};

function AddressField({
  id,
  label,
  register,
  error,
  required,
  requiredLabel,
  optionalLabel,
}: AddressFieldProps) {
  const errorId = `${id}-error`;

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>
        {label}
        {required ? (
          <span className="text-muted-foreground"> ({requiredLabel})</span>
        ) : optionalLabel ? (
          <span className="text-muted-foreground"> ({optionalLabel})</span>
        ) : null}
      </FieldLabel>
      <Input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        aria-required={required || undefined}
        className="bg-card px-3"
        id={id}
        {...register}
      />
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </Field>
  );
}
