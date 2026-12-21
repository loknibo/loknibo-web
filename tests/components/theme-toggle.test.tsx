import { fireEvent, render, screen } from "@testing-library/react";

import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";

import { ThemeToggle, themeStorageKey } from "@/components/common/theme-toggle";
import { createI18nInstance } from "@/i18n/config";

afterEach(() => {
  document.documentElement.classList.remove("dark");
  window.localStorage.clear();
});

describe("ThemeToggle", () => {
  it("switches to dark theme", () => {
    render(
      <I18nextProvider i18n={createI18nInstance("en")}>
        <ThemeToggle />
      </I18nextProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));

    expect(document.documentElement).toHaveClass("dark");
    expect(window.localStorage.getItem(themeStorageKey)).toBe("dark");
  });

  it("switches to light theme", () => {
    document.documentElement.classList.add("dark");

    render(
      <I18nextProvider i18n={createI18nInstance("en")}>
        <ThemeToggle />
      </I18nextProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Switch to light theme" }));

    expect(document.documentElement).not.toHaveClass("dark");
    expect(window.localStorage.getItem(themeStorageKey)).toBe("light");
  });
});
