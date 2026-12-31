import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";

import { useAuthNavigation } from "@/features/auth/hooks/use-auth-navigation";

import { OnboardingComplete } from "./components/onboarding-complete";
import { OnboardingLayout } from "./components/onboarding-layout";
import { OnboardingProgress } from "./components/onboarding-progress";
import { OnboardingStepper, type StepperItem } from "./components/onboarding-stepper";
import { formatOnboardingPhone } from "./format";
import { useCompleteOnboarding, useOnboardingErrorMessage } from "./hooks/use-onboarding";
import { useOnboardingDraft } from "./hooks/use-onboarding-draft";
import { OnboardingServiceError } from "./services/mock-onboarding-service";
import { getStepIndex, onboardingStepOrder } from "./step-config";
import { LocationStep } from "./steps/location-step";
import { ModeStep } from "./steps/mode-step";
import { PhoneStep } from "./steps/phone-step";
import { ReviewStep } from "./steps/review-step";
import type { OnboardingMode, OnboardingStepId } from "./types";

const routeApi = getRouteApi("/$locale/onboarding/");

export function OnboardingPage() {
  const { t } = useTranslation("auth");
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const navigateAfterAuth = useAuthNavigation();
  const reduceMotion = useReducedMotion();

  const { draft, setMode, setLocation, clear } = useOnboardingDraft();
  const completeMutation = useCompleteOnboarding();
  const toErrorMessage = useOnboardingErrorMessage();

  const [phone, setPhone] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | undefined>(undefined);
  const [completionError, setCompletionError] = useState<string | undefined>(undefined);
  const [completed, setCompleted] = useState(false);
  const [finalMode, setFinalMode] = useState<OnboardingMode | null>(null);

  const requestedStep = (search.step ?? "mode") as OnboardingStepId;
  const maxIndex = draft.mode ? onboardingStepOrder.length - 1 : 0;
  const stepIndex = Math.min(getStepIndex(requestedStep), maxIndex);
  const step = onboardingStepOrder[stepIndex];

  const directionRef = useRef(0);

  // Keep the URL from pointing past the furthest step the user may reach.
  // Skipped once completed, when the draft is cleared and the URL no longer matters.
  useEffect(() => {
    if (!completed && step !== requestedStep) {
      void navigate({ search: (previous) => ({ ...previous, step }), replace: true });
    }
  }, [completed, navigate, requestedStep, step]);

  // After completion, move the user into the app; the link below does the same
  // so nobody depends on this timer.
  useEffect(() => {
    if (!completed) {
      return;
    }

    const timer = window.setTimeout(() => {
      void navigateAfterAuth("/app");
    }, 2400);

    return () => window.clearTimeout(timer);
  }, [completed, navigateAfterAuth]);

  const go = (next: OnboardingStepId) => {
    directionRef.current = getStepIndex(next) >= stepIndex ? 1 : -1;
    void navigate({ search: (previous) => ({ ...previous, step: next }) });
  };

  const noop = () => undefined;

  const finish = () => {
    const mode = draft.mode;

    if (!mode) {
      go("mode");
      return;
    }

    setCompletionError(undefined);
    completeMutation.mutate(
      { mode, location: draft.location, phone },
      {
        onSuccess: () => {
          setFinalMode(mode);
          clear();
          setCompleted(true);
        },
        onError: (error) => {
          if (error instanceof OnboardingServiceError && error.code === "DUPLICATE_PHONE") {
            setPhoneError(toErrorMessage(error));
            go("phone");
            return;
          }

          setCompletionError(toErrorMessage(error));
        },
      },
    );
  };

  const stepperItems: StepperItem[] = onboardingStepOrder.map((id, index) => {
    const state = completed
      ? "complete"
      : index < stepIndex
        ? "complete"
        : index === stepIndex
          ? "current"
          : "upcoming";

    return { id, state, title: t(`onboarding.stepper.steps.${id}`), value: summaryFor(id) };
  });

  function summaryFor(id: OnboardingStepId): string | undefined {
    if (id === "mode") {
      return draft.mode ? t(`onboarding.mode.${draft.mode}.title`) : undefined;
    }

    if (id === "location") {
      if (!draft.location) {
        return t("onboarding.review.notAdded");
      }

      if (draft.location.method === "manual") {
        return draft.location.area;
      }

      return draft.location.address ?? t("onboarding.location.current.addedTitle");
    }

    if (id === "phone") {
      return phone ? formatOnboardingPhone(phone) : t("onboarding.review.notAdded");
    }

    return undefined;
  }

  const stepContent = completed ? (
    <OnboardingComplete
      mode={finalMode ?? draft.mode ?? "seeker"}
      onContinue={() => {
        void navigateAfterAuth("/app");
      }}
    />
  ) : step === "mode" ? (
    <ModeStep
      defaultMode={draft.mode}
      onSubmit={(mode) => {
        setMode(mode);
        go("location");
      }}
    />
  ) : step === "location" ? (
    <LocationStep
      defaultLocation={draft.location}
      onBack={() => go("mode")}
      onSkip={() => {
        setLocation(null);
        go("phone");
      }}
      onSubmit={(location) => {
        setLocation(location);
        go("phone");
      }}
    />
  ) : step === "phone" ? (
    <PhoneStep
      defaultPhone={phone}
      externalError={phoneError}
      onBack={() => go("location")}
      onClearExternalError={() => setPhoneError(undefined)}
      onSkip={() => {
        setPhone(null);
        go("review");
      }}
      onSubmit={(value) => {
        setPhone(value);
        setPhoneError(undefined);
        go("review");
      }}
    />
  ) : (
    <ReviewStep
      errorMessage={completionError}
      isSubmitting={completeMutation.isPending}
      location={draft.location}
      mode={draft.mode ?? "seeker"}
      onBack={() => go("phone")}
      onDismissError={() => setCompletionError(undefined)}
      onEdit={(target) => go(target)}
      onFinish={finish}
      phone={phone}
    />
  );

  return (
    <OnboardingLayout
      aside={<OnboardingStepper items={stepperItems} onEdit={completed ? noop : go} />}
      progress={completed ? undefined : <OnboardingProgress currentIndex={stepIndex} />}
    >
      <AnimatePresence custom={directionRef.current} initial={false} mode="wait">
        <motion.div
          animate={{ opacity: 1, x: 0 }}
          custom={directionRef.current}
          exit={{
            opacity: 0,
            x: reduceMotion ? 0 : directionRef.current * -8,
            transition: { duration: reduceMotion ? 0.1 : 0.14, ease: [0.4, 0, 1, 1] },
          }}
          initial={{ opacity: 0, x: reduceMotion ? 0 : directionRef.current * 12 }}
          key={completed ? "complete" : step}
          transition={{ duration: reduceMotion ? 0.12 : 0.22, ease: [0.23, 1, 0.32, 1] }}
        >
          {stepContent}
        </motion.div>
      </AnimatePresence>
    </OnboardingLayout>
  );
}
