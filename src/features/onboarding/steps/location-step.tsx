import { useEffect, useId, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Edit02Icon, Gps01Icon } from "@hugeicons/core-free-icons";
import { APIProvider } from "@vis.gl/react-google-maps";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { useValidationErrorMessage } from "@/features/auth/components/auth-fields";
import { LocationSearch } from "@/features/location/maps/components/location-search";
import {
  MapPinEditor,
  type ResolvedGeoPoint,
} from "@/features/location/maps/components/map-pin-editor";
import { BANGLADESH_REGION_CODE, mapsLanguageForLocale } from "@/features/location/maps/config";
import { useMapsKey } from "@/features/location/maps/use-maps-key";
import { useLocale } from "@/i18n/use-locale";

import { LocationStatusPanel } from "../components/location-status-panel";
import { OnboardingChoiceCard } from "../components/onboarding-choice-card";
import { OnboardingStep } from "../components/onboarding-step";
import { OnboardingStepActions } from "../components/onboarding-step-actions";
import { useGeolocation } from "../hooks/use-geolocation";
import { type ManualLocationFormValues, manualLocationSchema } from "../schemas";
import type { OnboardingLocation, OnboardingLocationMethod } from "../types";

type LocationStepProps = {
  defaultLocation: OnboardingLocation | null;
  onSubmit: (location: OnboardingLocation) => void;
  onBack: () => void;
  onSkip: () => void;
};

type EditorSeed = {
  point: { lat: number; lng: number };
  address: string | null;
  placeId: string | null;
  key: string;
};

export function LocationStep({ defaultLocation, onSubmit, onBack, onSkip }: LocationStepProps) {
  const { t } = useTranslation("auth");
  const locale = useLocale();
  const validationMessage = useValidationErrorMessage();
  const areaId = useId();
  const areaErrorId = useId();
  const currentErrorId = useId();

  const mapsKey = useMapsKey();
  const mapsLanguage = mapsLanguageForLocale(locale);

  const searchLabels = {
    placeholder: t("onboarding.location.search.placeholder"),
    loading: t("onboarding.location.search.loading"),
    empty: t("onboarding.location.search.empty"),
    error: t("onboarding.location.search.error"),
    detailsError: t("onboarding.location.search.detailsError"),
  };
  const mapLabels = {
    mapAriaLabel: t("onboarding.location.map.ariaLabel"),
    resolving: t("onboarding.location.map.resolving"),
    adjust: t("onboarding.location.map.adjust"),
  };

  // Maps components touch the DOM and the Google SDK, so only engage them after
  // mount to stay safe during server rendering.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const mapsEnabled = Boolean(mapsKey) && mounted;

  const restoredCurrent = defaultLocation?.method === "current" ? defaultLocation : null;
  const restoredSearch = defaultLocation?.method === "search" ? defaultLocation : null;

  const [method, setMethod] = useState<OnboardingLocationMethod | null>(() => {
    if (defaultLocation?.method === "manual" || defaultLocation?.method === "current") {
      return defaultLocation.method;
    }
    if (defaultLocation?.method === "search") {
      return "manual";
    }
    return null;
  });
  const [currentError, setCurrentError] = useState(false);

  const [resolved, setResolved] = useState<ResolvedGeoPoint | null>(() => {
    const restored = restoredCurrent ?? restoredSearch;
    if (!restored) {
      return null;
    }
    return {
      latitude: restored.latitude,
      longitude: restored.longitude,
      address: restored.address,
      placeId: restored.placeId,
    };
  });

  const [searchSeed, setSearchSeed] = useState<EditorSeed | null>(() =>
    restoredSearch
      ? {
          point: { lat: restoredSearch.latitude, lng: restoredSearch.longitude },
          address: restoredSearch.address,
          placeId: restoredSearch.placeId,
          key: "restored-search",
        }
      : null,
  );

  const seedCounter = useRef(0);

  const geo = useGeolocation(restoredCurrent);

  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm<ManualLocationFormValues>({
    resolver: zodResolver(manualLocationSchema),
    defaultValues: {
      method: "manual",
      area: defaultLocation?.method === "manual" ? defaultLocation.area : "",
    },
    mode: "onSubmit",
  });
  const areaError = validationMessage(errors.area?.message);

  const selectMethod = (value: string) => {
    setCurrentError(false);
    setResolved(null);
    setSearchSeed(null);
    setMethod(value as OnboardingLocationMethod);
  };

  const switchToManual = () => {
    setCurrentError(false);
    setResolved(null);
    setMethod("manual");
    if (!mapsEnabled) {
      window.setTimeout(() => setFocus("area"), 0);
    }
  };

  const nowStamp = () => new Date().toISOString();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (method === "current") {
      if (mapsEnabled) {
        if (resolved) {
          onSubmit({ method: "current", ...resolved, capturedAt: nowStamp() });
        } else {
          setCurrentError(true);
        }
      } else if (geo.location) {
        onSubmit(geo.location);
      } else {
        setCurrentError(true);
      }
      return;
    }

    if (method === "manual") {
      if (mapsEnabled) {
        if (resolved) {
          onSubmit({ method: "search", ...resolved, capturedAt: nowStamp() });
        } else {
          setCurrentError(true);
        }
      } else {
        void handleSubmit(({ area }) => onSubmit({ method: "manual", area }))(event);
      }
      return;
    }

    // Nothing selected: location is optional, so steer the user to skip.
    setCurrentError(true);
  };

  const currentPanel =
    mapsEnabled && geo.location ? (
      <MapPinEditor
        labels={mapLabels}
        initialAddress={null}
        initialPlaceId={null}
        initialPoint={{ lat: geo.location.latitude, lng: geo.location.longitude }}
        key={`current-${geo.location.capturedAt}`}
        language={mapsLanguage}
        onResolved={setResolved}
      />
    ) : mapsEnabled && restoredCurrent ? (
      <MapPinEditor
        labels={mapLabels}
        initialAddress={restoredCurrent.address}
        initialPlaceId={restoredCurrent.placeId}
        initialPoint={{ lat: restoredCurrent.latitude, lng: restoredCurrent.longitude }}
        key="current-restored"
        language={mapsLanguage}
        onResolved={setResolved}
      />
    ) : (
      <LocationStatusPanel
        onRequest={() => {
          setCurrentError(false);
          geo.request();
        }}
        onUseManual={switchToManual}
        status={geo.status}
      />
    );

  const manualPanel = mapsEnabled ? (
    <div className="flex flex-col gap-4">
      <LocationSearch
        labels={searchLabels}
        language={mapsLanguage}
        onSelect={(place) => {
          setCurrentError(false);
          seedCounter.current += 1;
          setSearchSeed({
            point: { lat: place.latitude, lng: place.longitude },
            address: place.address,
            placeId: place.placeId,
            key: `search-${seedCounter.current}`,
          });
          setResolved(place);
        }}
      />
      {searchSeed ? (
        <MapPinEditor
          labels={mapLabels}
          initialAddress={searchSeed.address}
          initialPlaceId={searchSeed.placeId}
          initialPoint={searchSeed.point}
          key={searchSeed.key}
          language={mapsLanguage}
          onResolved={setResolved}
        />
      ) : null}
    </div>
  ) : (
    <Field data-invalid={Boolean(areaError)}>
      <FieldLabel htmlFor={areaId}>{t("onboarding.location.manual.label")}</FieldLabel>
      <Input
        aria-describedby={areaError ? areaErrorId : undefined}
        aria-invalid={Boolean(areaError)}
        autoComplete="address-level2"
        className="bg-card px-3"
        id={areaId}
        {...register("area")}
      />
      <FieldDescription>{t("onboarding.location.manual.hint")}</FieldDescription>
      {areaError ? <FieldError id={areaErrorId}>{areaError}</FieldError> : null}
    </Field>
  );

  const body = (
    <>
      <RadioGroup
        aria-label={t("onboarding.location.title")}
        onValueChange={selectMethod}
        value={method}
      >
        <OnboardingChoiceCard
          description={t("onboarding.location.current.cardDescription")}
          disabled={geo.status === "unsupported"}
          icon={Gps01Icon}
          title={t("onboarding.location.current.cardTitle")}
          value="current"
        />
        <OnboardingChoiceCard
          description={t("onboarding.location.manual.cardDescription")}
          icon={Edit02Icon}
          title={t("onboarding.location.manual.cardTitle")}
          value="manual"
        />
      </RadioGroup>

      {method === "current" ? (
        <div className="flex flex-col gap-2">
          {currentPanel}
          {currentError ? (
            <p className="text-sm text-destructive" id={currentErrorId} role="alert">
              {t("onboarding.location.current.required")}
            </p>
          ) : null}
        </div>
      ) : null}

      {method === "manual" ? manualPanel : null}

      {method === null && currentError ? (
        <p className="text-sm text-destructive" role="alert">
          {t("onboarding.location.chooseOrSkip")}
        </p>
      ) : null}
    </>
  );

  return (
    <OnboardingStep
      description={t("onboarding.location.description")}
      onSubmit={submit}
      title={t("onboarding.location.title")}
    >
      {mapsEnabled && mapsKey ? (
        <APIProvider apiKey={mapsKey} language={mapsLanguage} region={BANGLADESH_REGION_CODE}>
          {body}
        </APIProvider>
      ) : (
        body
      )}

      <OnboardingStepActions
        backLabel={t("onboarding.actions.back")}
        continueLabel={t("onboarding.actions.continue")}
        onBack={onBack}
        onSkip={onSkip}
        skipLabel={t("onboarding.actions.skip")}
      />
    </OnboardingStep>
  );
}
