import { render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";

import { AuthOtherOptions } from "@/features/auth/components/auth-other-options";
import { createI18nInstance } from "@/i18n/config";

function renderOptions({
  disabled = false,
  onSelect = vi.fn(),
  primaryMethod = "phone" as "email" | "google" | "phone",
} = {}) {
  const view = render(
    <I18nextProvider i18n={createI18nInstance("en")}>
      <AuthOtherOptions
        disabled={disabled}
        onSelect={onSelect}
        primaryMethod={primaryMethod}
        purpose="login"
      />
    </I18nextProvider>,
  );

  return { ...view, onSelect };
}

describe("AuthOtherOptions", () => {
  it("starts collapsed and toggles with Enter and Space", async () => {
    const user = userEvent.setup();
    renderOptions();
    const trigger = screen.getByRole("button", { name: "Other sign-in options" });

    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.tab();
    expect(document.activeElement).toBe(trigger);
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("shows only non-primary methods in the approved order", async () => {
    const user = userEvent.setup();
    renderOptions();

    await user.click(screen.getByRole("button", { name: "Other sign-in options" }));
    const options = screen
      .getAllByRole("button")
      .filter((button) => button !== screen.getByRole("button", { name: "Other sign-in options" }));

    expect(options.map((option) => option.textContent)).toEqual([
      "Continue with Google",
      "Sign in with email",
    ]);
    expect(screen.queryByRole("button", { name: "Sign in with mobile number" })).toBeNull();
  });

  it("calls the selection callback", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderOptions({ onSelect });

    await user.click(screen.getByRole("button", { name: "Other sign-in options" }));
    await user.click(screen.getByRole("button", { name: "Sign in with email" }));

    expect(onSelect).toHaveBeenCalledWith("email");
  });

  it("disables the trigger and choices while pending", async () => {
    const user = userEvent.setup();
    const view = renderOptions();
    const trigger = screen.getByRole("button", { name: "Other sign-in options" });

    await user.click(trigger);
    view.rerender(
      <I18nextProvider i18n={createI18nInstance("en")}>
        <AuthOtherOptions disabled onSelect={view.onSelect} primaryMethod="phone" purpose="login" />
      </I18nextProvider>,
    );

    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Sign in with email" })).toBeDisabled();
  });

  it("collapses after the primary method changes", async () => {
    const user = userEvent.setup();
    const view = renderOptions();
    const trigger = screen.getByRole("button", { name: "Other sign-in options" });

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    view.rerender(
      <I18nextProvider i18n={createI18nInstance("en")}>
        <AuthOtherOptions onSelect={view.onSelect} primaryMethod="email" purpose="login" />
      </I18nextProvider>,
    );

    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
