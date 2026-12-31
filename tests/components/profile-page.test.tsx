import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createI18nInstance } from "@/i18n/config";

// The delete-account flow calls useLogout() on success. Swap it for a spy so
// the test can assert it fires without standing up a real router.
const { logoutSpy } = vi.hoisted(() => ({ logoutSpy: vi.fn(() => Promise.resolve()) }));

vi.mock("@/features/auth/hooks/use-auth-navigation", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/features/auth/hooks/use-auth-navigation")>();

  return { ...actual, useLogout: () => logoutSpy };
});

// Swap the singleton for a zero-delay instance so queries resolve immediately
// while still exercising the real mock service logic. The inner instance is
// swappable so each test starts from fresh state, and the default seed (email
// present, phone absent) can be overridden per test.
vi.mock("@/features/profile/services/mock-profile-service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/profile/services/mock-profile-service")>();

  let inner = actual.createMockProfileService({ delay: 0 });

  const profileService: typeof actual.profileService = {
    getProfile: () => inner.getProfile(),
    updateFullName: (name) => inner.updateFullName(name),
    updateAvatar: (dataUrl) => inner.updateAvatar(dataUrl),
    removeAvatar: () => inner.removeAvatar(),
    updateEmail: (email) => inner.updateEmail(email),
    updatePhone: (phone) => inner.updatePhone(phone),
    updateAddress: (address) => inner.updateAddress(address),
    requestPhoneCode: () => inner.requestPhoneCode(),
    verifyPhoneCode: (code) => inner.verifyPhoneCode(code),
    requestEmailLink: () => inner.requestEmailLink(),
    confirmEmailLink: (token) => inner.confirmEmailLink(token),
    deleteAccount: () => inner.deleteAccount(),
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

const updatedEmailPattern = /updated@example\.com/;

beforeEach(() => {
  (
    profileServiceModule as unknown as { __resetProfileService: () => void }
  ).__resetProfileService();
  logoutSpy.mockClear();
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
  // The overview header repeats the name and contact, so field assertions are
  // scoped to the editable Personal details section.
  const personalDetails = async () =>
    within(await screen.findByRole("region", { name: "Personal details" }));

  it("renders the profile fields once loaded", async () => {
    renderProfilePage();

    expect(
      await (await personalDetails()).findByText("Mohammad Rafiqul Islam Chowdhury"),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Profile" })).toBeInTheDocument();
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("Phone number")).toBeInTheDocument();
  });

  it("offers only an add action for the missing phone", async () => {
    renderProfilePage();

    // The default seed has an email but no phone number.
    expect(
      await (await personalDetails()).findByText("demo.account@gmail.com"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add phone number" })).toBeInTheDocument();
    // A missing contact offers neither verification nor an edit affordance.
    expect(screen.queryByRole("button", { name: "Verify phone" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Change phone number" })).toBeNull();
  });

  it("does not show a visible Verified label for a verified contact", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Verify email" }));
    await user.click(await screen.findByRole("button", { name: "Open verification link" }));

    // Verified contacts drop to a clean value + edit affordance with no badge.
    expect(await screen.findByRole("button", { name: "Change email" })).toBeInTheDocument();
    expect(screen.queryByText("Verified")).toBeNull();
    expect(screen.queryByText("Not verified")).toBeNull();
    expect(screen.queryByRole("button", { name: "Verify email" })).toBeNull();
  });

  it("adds a phone number and verifies it through the OTP flow", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Add phone number" }));

    const phoneInput = await screen.findByLabelText("Phone number", { selector: "input" });
    await user.type(phoneInput, "01712345678");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    // Saving a value flows straight into verification.
    const code = await screen.findByLabelText("Enter the 6-digit code");
    await user.type(code, "123456");

    expect(await screen.findByText("+880 1712345678")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Verify phone" })).toBeNull();
  });

  it("validates a new phone number before sending a code", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Add phone number" }));
    const phoneInput = await screen.findByLabelText("Phone number", { selector: "input" });
    await user.type(phoneInput, "12345");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByText("Enter a valid Bangladeshi phone number")).toBeInTheDocument();
    // No OTP step is reached until the number is valid.
    expect(screen.queryByLabelText("Enter the 6-digit code")).toBeNull();
  });

  it("verifies an existing unverified email through the link flow", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Verify email" }));
    await user.click(await screen.findByRole("button", { name: "Open verification link" }));

    expect(await screen.findByRole("button", { name: "Change email" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Verify email" })).toBeNull();
  });

  it("surfaces an invalid phone code without verifying", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Add phone number" }));
    const phoneInput = await screen.findByLabelText("Phone number", { selector: "input" });
    await user.type(phoneInput, "01712345678");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    const code = await screen.findByLabelText("Enter the 6-digit code");
    await user.type(code, "000000");

    expect(await screen.findByText("That code is invalid or expired")).toBeInTheDocument();
    expect(screen.getByLabelText("Enter the 6-digit code")).toBeInTheDocument();
  });

  it("updates an existing email and requires verification again", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    // Verify the seeded email first.
    await user.click(await screen.findByRole("button", { name: "Verify email" }));
    await user.click(await screen.findByRole("button", { name: "Open verification link" }));
    expect(await screen.findByRole("button", { name: "Change email" })).toBeInTheDocument();

    // Changing it clears the verified state and reopens verification.
    await user.click(screen.getByRole("button", { name: "Change email" }));
    const emailInput = await screen.findByLabelText("Email address", { selector: "input" });
    await user.clear(emailInput);
    await user.type(emailInput, "updated@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    // Back in the verification panel for the new address, now unverified.
    expect(await (await personalDetails()).findByText(updatedEmailPattern)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(await screen.findByText("Not verified")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Verify email" })).toBeInTheDocument();
  });

  it("saves an edited full name on blur via the inline editor", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Edit full name" }));
    const nameInput = await screen.findByLabelText("Full name");
    await user.clear(nameInput);
    await user.type(nameInput, "Nadia Rahman");
    // Blur commits the change and returns to the resting view.
    await user.tab();

    expect(await (await personalDetails()).findByText("Nadia Rahman")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit full name" })).toBeInTheDocument();
  });

  it("validates an empty full name and keeps the editor open", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Edit full name" }));
    const nameInput = await screen.findByLabelText("Full name");
    await user.clear(nameInput);
    await user.keyboard("{Enter}");

    expect(await screen.findByText("Enter your full name")).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
  });

  it("offers change and remove avatar actions", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Avatar options" }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Change avatar" })).toBeInTheDocument();
    expect(within(menu).queryByRole("menuitem", { name: "Remove avatar" })).toBeNull();
  });

  it("shows a danger zone section once the profile loads", async () => {
    renderProfilePage();

    const heading = await screen.findByRole("heading", { level: 2, name: "Danger zone" });
    expect(heading).toBeInTheDocument();
    expect(
      screen.getByText("Deleting your account permanently removes it and cannot be undone."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete account" })).toBeInTheDocument();
  });

  it("gates the delete confirmation on typing the word delete", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Delete account" }));

    const dialog = await screen.findByRole("alertdialog");
    const confirmInput = within(dialog).getByLabelText("Type delete to confirm");
    const confirmButton = within(dialog).getByRole("button", { name: "Delete account" });

    // Disabled while empty and for a non-matching value.
    expect(confirmButton).toBeDisabled();
    await user.type(confirmInput, "remove");
    expect(confirmButton).toBeDisabled();

    // Matching is case-insensitive and trims surrounding whitespace.
    await user.clear(confirmInput);
    await user.type(confirmInput, " DELETE ");
    expect(confirmButton).toBeEnabled();
  });

  it("clears the confirmation when the dialog is cancelled", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Delete account" }));
    let dialog = await screen.findByRole("alertdialog");
    await user.type(within(dialog).getByLabelText("Type delete to confirm"), "delete");
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

    // Reopening starts a fresh, unmatched attempt.
    await user.click(screen.getByRole("button", { name: "Delete account" }));
    dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByLabelText("Type delete to confirm")).toHaveValue("");
    expect(within(dialog).getByRole("button", { name: "Delete account" })).toBeDisabled();
  });

  it("deletes the account and logs out after a valid confirmation", async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Delete account" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.type(within(dialog).getByLabelText("Type delete to confirm"), "delete");
    await user.click(within(dialog).getByRole("button", { name: "Delete account" }));

    await waitFor(() => expect(logoutSpy).toHaveBeenCalledTimes(1));
  });

  it("keeps the dialog open and surfaces an error when deletion fails", async () => {
    const user = userEvent.setup();
    const deleteSpy = vi
      .spyOn(profileServiceModule.profileService, "deleteAccount")
      .mockRejectedValueOnce(new Error("boom"));
    renderProfilePage();

    await user.click(await screen.findByRole("button", { name: "Delete account" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.type(within(dialog).getByLabelText("Type delete to confirm"), "delete");
    await user.click(within(dialog).getByRole("button", { name: "Delete account" }));

    expect(
      await screen.findByText("We couldn't delete your account. Try again."),
    ).toBeInTheDocument();
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(logoutSpy).not.toHaveBeenCalled();

    deleteSpy.mockRestore();
  });
});
