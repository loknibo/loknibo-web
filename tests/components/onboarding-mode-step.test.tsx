import { render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";

import { ModeStep } from "@/features/onboarding/steps/mode-step";
import { createI18nInstance } from "@/i18n/config";

const seekerPattern = /Find help/i;
const providerPattern = /Offer my services/i;

function renderStep({
  onSubmit = vi.fn(),
  defaultMode = null as "seeker" | "provider" | null,
} = {}) {
  render(
    <I18nextProvider i18n={createI18nInstance("en")}>
      <ModeStep defaultMode={defaultMode} onSubmit={onSubmit} />
    </I18nextProvider>,
  );

  return { onSubmit };
}

describe("ModeStep", () => {
  it("shows both modes as radio choices", () => {
    renderStep();

    expect(screen.getByRole("radio", { name: seekerPattern })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: providerPattern })).toBeInTheDocument();
  });

  it("blocks continuing until a mode is chosen and associates the error with the group", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderStep();

    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(onSubmit).not.toHaveBeenCalled();
    const group = screen.getByRole("radiogroup");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Choose how you'll start.");
    expect(group).toHaveAttribute("aria-describedby", alert.id);
    expect(group).toHaveAttribute("aria-invalid", "true");
  });

  it("submits the chosen mode", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderStep();

    await user.click(screen.getByRole("radio", { name: seekerPattern }));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(onSubmit).toHaveBeenCalledWith("seeker");
  });
});
