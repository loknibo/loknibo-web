import { useEffect, useId, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { APIProvider } from "@vis.gl/react-google-maps";
import { type UseFormRegisterReturn, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { toastManager } from "@/components/ui/toast";
import { LocationMap } from "@/features/location/maps/components/location-map";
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

type AddressSectionProps = {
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

export function AddressSection({ address }: AddressSectionProps) {
  const { t } = useTranslation("profile");
  const locale = useLocale();
  const updateAddress = useUpdateAddress();

  const headingId = useId();
  const formId = useId();
  const mapsKey = useMapsKey();
  const mapsLanguage = mapsLanguageForLocale(locale);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const mapsEnabled = Boolean(mapsKey) && mounted;

  const [isEditing, setIsEditing] = useState(false);
  const [seed, setSeed] = useState<EditorSeed | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const seedCounter = useRef(0);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    formState: { errors },
  } = useForm<ProfileAddressFormValues>({
    resolver: zodResolver(profileAddressSchema),
    defaultValues: toFormValues(address),
    mode: "onSubmit",
  });

  // Focus the first field once the inline editor's fields are mounted.
  useEffect(() => {
    if (isEditing) {
      setFocus("housePlotNumber");
    }
  }, [isEditing, setFocus]);

  const startEditing = () => {
    reset(toFormValues(address));
    setSeed(seedFromAddress(address));
    setSaveError(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    reset(toFormValues(address));
    setSeed(seedFromAddress(address));
    setSaveError(null);
    setIsEditing(false);
  };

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
      setIsEditing(false);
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
    <section
      aria-labelledby={headingId}
      className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-foreground" id={headingId}>
            {t("settings.address.heading")}
          </h2>
          <p className="max-w-prose text-sm text-muted-foreground">
            {t("settings.address.description")}
          </p>
        </div>

        {!isEditing &&
          (address ? (
            <Button
              aria-label={t("settings.address.edit")}
              className="shrink-0 text-muted-foreground"
              onClick={startEditing}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <Icon aria-hidden="true" icon={PencilEdit02Icon} />
            </Button>
          ) : (
            <Button className="shrink-0" onClick={startEditing} type="button" variant="outline">
              {t("settings.address.add")}
            </Button>
          ))}
      </div>

      <div className="mt-5 border-t border-border pt-5">
        {isEditing ? (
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

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button
                className="w-full sm:w-auto"
                disabled={updateAddress.isPending}
                onClick={cancelEditing}
                type="button"
                variant="outline"
              >
                {t("settings.address.cancel")}
              </Button>
              <Button
                className="w-full sm:w-auto"
                isLoading={updateAddress.isPending}
                type="submit"
              >
                {updateAddress.isPending
                  ? t("settings.address.saving")
                  : t("settings.address.save")}
              </Button>
            </div>
          </form>
        ) : address ? (
          <AddressSummary
            address={address}
            mapsEnabled={mapsEnabled}
            mapsKey={mapsKey}
            mapsLanguage={mapsLanguage}
          />
        ) : (
          <p className="text-sm text-muted-foreground">{t("settings.address.empty")}</p>
        )}
      </div>
    </section>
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
