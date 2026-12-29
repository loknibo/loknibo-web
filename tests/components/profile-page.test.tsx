import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createI18nInstance } from "@/i18n/config";

// Swap the singleton for a zero-delay instance so queries resolve immediately
// while still exercising the real mock service logic. The inner instance is
// swappable so each test starts from fresh (unverified) state.
vi.mock("@/features/profile/services/mock-profile-service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/profile/services/mock-profile-service")>();

  let inner = actual.createMockProfileService({ delay: 0 });

  const profileService: typeof actual.profileService = {
    getProfile: () => inner.getProfile(),
    updateFullName: (name) => inner.updateFullName(name),
    updateAvatar: (dataUrl) => inner.updateAvatar(dataUrl),
    removeAvatar: () => inner.removeAvatar(),
    requestPhoneCode: () => inner.requestPhoneCode(),
    verifyPhoneCode: (code) => inner.verifyPhoneCode(code),
    requestEmailLink: () => inner.requestEmailLink(),
    confirmEmailLink: (token) => inner.confirmEmailLink(token),
  };

  return {
    ...actual,
    profileService,
    __resetProfileService: () => {
      inner = actual.createMockProfileService({ delay: 0 });
    },
  };
});

import { ProfilePage } from "@/features/profile/profile-page";
// biome-ignore lint/performance/noNamespaceImport: the test reads the mock-only __resetProfileService export, which is not on the module's public type.
import * as profileServiceModule from "@/features/profile/services/mock-profile-service";

beforeEach(() => {
  (
    profileServiceModule as unknown as { __resetProfileService: () => void }
  ).__resetProfileService();
});

function renderProfilePage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <I18nextProvider i18n={createI18nInstance("en")}>
      <QueryClientProvider client={queryClient}>
        <ProfilePage />
      </QueryClientProvider>
    </I18nextProvider>,
  );
}

describe("ProfilePage", () => {
  it("renders the profile fields once loaded", async () => {
    renderProfilePage();

    const nameInput = await screen.findByLabelText("Full name");
    expect(nameInput).toHaveValue("Mohammad Rafiqul Islam Chowdhury");
    expect(screen.getByRole("heading", { level: 1, name: "Profile" })).toBeInTheDocument();
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("Phone number")).toBeInTheDocument();
    expect(screen.getAllByText("Not verified")).toHaveLength(2);
  });

  it("verifies the phone number through the OTP flow", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Verify phone" }));

    const code = await screen.findByLabelText("Enter the 6-digit code");
    await user.type(code, "123456");

    expect(await screen.findByText("Phone number verified")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Verify phone" })).toBeNull();
    expect(screen.getByText("Not verified")).toBeInTheDocument();
  });

  it("surfaces an invalid phone code without verifying", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Verify phone" }));
    const code = await screen.findByLabelText("Enter the 6-digit code");
    await user.type(code, "000000");

    expect(await screen.findByText("That code is invalid or expired")).toBeInTheDocument();
    // The panel stays open and the phone is not verified.
    expect(screen.queryByText("Phone number verified")).toBeNull();
    expect(screen.getByLabelText("Enter the 6-digit code")).toBeInTheDocument();
  });

  it("verifies the email through the link flow", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Verify email" }));
    await user.click(await screen.findByRole("button", { name: "Open verification link" }));

    expect(await screen.findByText("Email verified")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Verify email" })).toBeNull();
  });

  it("saves an edited full name", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    const nameInput = await screen.findByLabelText("Full name");
    await user.clear(nameInput);
    await user.type(nameInput, "Nadia Rahman");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Full name updated")).toBeInTheDocument();
    expect(nameInput).toHaveValue("Nadia Rahman");
  });

  it("validates an empty full name", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    const nameInput = await screen.findByLabelText("Full name");
    await user.clear(nameInput);
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Enter your full name")).toBeInTheDocument();
  });

  it("offers change and remove avatar actions", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Avatar options" }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Change avatar" })).toBeInTheDocument();
    // No avatar is set initially, so removal is not offered.
    expect(within(menu).queryByRole("menuitem", { name: "Remove avatar" })).toBeNull();
  });
});
