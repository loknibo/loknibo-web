import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createI18nInstance } from "@/i18n/config";

// Swap the singleton for a zero-delay instance so queries resolve immediately
// while exercising the real mock service. Reset between tests for isolation.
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

import { AddressSection } from "@/features/profile/components/address-section";
import { useProfileQuery } from "@/features/profile/hooks/use-profile";
// biome-ignore lint/performance/noNamespaceImport: the test reads the mock-only __resetProfileService export.
import * as profileServiceModule from "@/features/profile/services/mock-profile-service";

const MAP_UNAVAILABLE_PATTERN = /Map location selection is unavailable/i;
const AREA_LABEL_PATTERN = /Area \/ thana/i;
const CITY_LABEL_PATTERN = /^City/i;
const REMOVE_PATTERN = /remove/i;

beforeEach(() => {
  (
    profileServiceModule as unknown as { __resetProfileService: () => void }
  ).__resetProfileService();
});

// Reads the profile the same way the page does so the mutation's query-cache
// update flows back into the address prop.
function Harness() {
  const { data } = useProfileQuery();
  if (!data) {
    return null;
  }
  return <AddressSection address={data.address} />;
}

function renderSection() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <I18nextProvider i18n={createI18nInstance("en")}>
      <QueryClientProvider client={queryClient}>
        <Harness />
      </QueryClientProvider>
    </I18nextProvider>,
  );
}

describe("AddressSection (inline, text fallback)", () => {
  it("renders as its own labelled section with no remove action", async () => {
    renderSection();

    expect(await screen.findByRole("region", { name: "Address" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: REMOVE_PATTERN })).not.toBeInTheDocument();
  });

  it("adds an address through the inline form and shows it in the summary", async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(await screen.findByRole("button", { name: "Add address" }));

    // No Maps key in the test environment: the map/search degrade to a note.
    expect(screen.getByText(MAP_UNAVAILABLE_PATTERN)).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(AREA_LABEL_PATTERN), "Banani");
    await user.type(screen.getByLabelText(CITY_LABEL_PATTERN), "Dhaka");
    await user.click(screen.getByRole("button", { name: "Save address" }));

    // The inline form closes back to the read-only summary with an edit control.
    expect(await screen.findByRole("button", { name: "Edit address" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save address" })).not.toBeInTheDocument();
    expect(screen.getByText("Banani")).toBeInTheDocument();
    expect(screen.getByText("Dhaka")).toBeInTheDocument();
  });

  it("blocks saving when the required fields are empty", async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(await screen.findByRole("button", { name: "Add address" }));
    await user.click(screen.getByRole("button", { name: "Save address" }));

    expect(await screen.findByText("Enter an area or thana.")).toBeInTheDocument();
    expect(screen.getByText("Enter a city.")).toBeInTheDocument();
    // The inline form stays open on invalid input and marks the fields invalid.
    expect(screen.getByRole("button", { name: "Save address" })).toBeInTheDocument();
    expect(screen.getByLabelText(AREA_LABEL_PATTERN)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(CITY_LABEL_PATTERN)).toHaveAttribute("aria-invalid", "true");
  });

  it("discards the draft and returns to the empty state on cancel", async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(await screen.findByRole("button", { name: "Add address" }));
    await user.type(screen.getByLabelText(AREA_LABEL_PATTERN), "Gulshan");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(await screen.findByText("No address added yet.")).toBeInTheDocument();
    expect(screen.queryByLabelText(AREA_LABEL_PATTERN)).not.toBeInTheDocument();

    // Reopening starts from a clean draft, not the discarded value.
    await user.click(screen.getByRole("button", { name: "Add address" }));
    expect(screen.getByLabelText(AREA_LABEL_PATTERN)).toHaveValue("");
  });

  it("preserves an existing geo point when saved without a Maps key", async () => {
    const geoPoint = {
      latitude: 23.75,
      longitude: 90.39,
      address: "Dhanmondi, Dhaka",
      placeId: "p1",
    };
    await profileServiceModule.profileService.updateAddress({
      housePlotNumber: null,
      roadNumber: null,
      area: "Dhanmondi",
      city: "Dhaka",
      postalCode: null,
      geoPoint,
    });

    const updateSpy = vi.spyOn(profileServiceModule.profileService, "updateAddress");
    const user = userEvent.setup();
    renderSection();

    await user.click(await screen.findByRole("button", { name: "Edit address" }));
    await user.click(screen.getByRole("button", { name: "Save address" }));

    await waitFor(() => expect(updateSpy).toHaveBeenCalledTimes(1));
    expect(updateSpy.mock.calls[0]?.[0]?.geoPoint).toEqual(geoPoint);
    updateSpy.mockRestore();
  });
});
