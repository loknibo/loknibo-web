import { render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";

import { LocationStep } from "@/features/onboarding/steps/location-step";
import { createI18nInstance } from "@/i18n/config";

const currentLocationPattern = /Use my current location/i;
const manualAreaPattern = /Enter my area/i;

// Without a Google Maps key the step degrades to the plain text fallback, which
// is the path exercised here. The Maps picker path is verified manually with a
// live key.
function renderStep({ onSubmit = vi.fn(), onBack = vi.fn(), onSkip = vi.fn() } = {}) {
  render(
    <I18nextProvider i18n={createI18nInstance("en")}>
      <LocationStep defaultLocation={null} onBack={onBack} onSkip={onSkip} onSubmit={onSubmit} />
    </I18nextProvider>,
  );

  return { onSubmit, onBack, onSkip };
}

describe("LocationStep (text fallback)", () => {
  it("offers both location methods", () => {
    renderStep();

    expect(screen.getByRole("radio", { name: currentLocationPattern })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: manualAreaPattern })).toBeInTheDocument();
  });

  it("submits a manually entered area", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderStep();

    await user.click(screen.getByRole("radio", { name: manualAreaPattern }));
    await user.type(screen.getByLabelText("Area or neighbourhood"), "Mirpur");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(onSubmit).toHaveBeenCalledWith({ method: "manual", area: "Mirpur" });
  });

  it("blocks an empty manual area", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderStep();

    await user.click(screen.getByRole("radio", { name: manualAreaPattern }));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("skips the step without a selection", async () => {
    const user = userEvent.setup();
    const { onSkip } = renderStep();

    await user.click(screen.getByRole("button", { name: "Skip for now" }));

    expect(onSkip).toHaveBeenCalledTimes(1);
  });
});
