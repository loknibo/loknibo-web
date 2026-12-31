import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createI18nInstance } from "@/i18n/config";

const { navigateSpy } = vi.hoisted(() => ({ navigateSpy: vi.fn(() => Promise.resolve()) }));

const electricalLinkName = /Electrical/;

// SeekerLink and the home search submit through the router; stub useRouter so
// the links render as anchors and navigation is observable without a real
// router tree.
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return { ...actual, useRouter: () => ({ navigate: navigateSpy }) };
});

// Zero-delay seeker mock so discovery queries resolve immediately while still
// exercising the real seed and saved-provider logic.
vi.mock("@/features/seeker/services/mock-seeker-service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/seeker/services/mock-seeker-service")>();
  let inner = actual.createMockSeekerService({ delay: 0 });
  const seekerService: typeof actual.seekerService = {
    listCategories: (signal) => inner.listCategories(signal),
    getCategory: (slug, signal) => inner.getCategory(slug, signal),
    listCatalogServices: (signal) => inner.listCatalogServices(signal),
    listServiceAreas: (signal) => inner.listServiceAreas(signal),
    listNearbyProviders: (input, signal) => inner.listNearbyProviders(input, signal),
    listWorkHighlights: (signal) => inner.listWorkHighlights(signal),
    getProvider: (id, signal) => inner.getProvider(id, signal),
    search: (filters, signal) => inner.search(filters, signal),
    matchProviders: (input, signal) => inner.matchProviders(input, signal),
    listSavedProviderIds: (signal) => inner.listSavedProviderIds(signal),
    listSavedProviders: (signal) => inner.listSavedProviders(signal),
    setProviderSaved: (id, saved, signal) => inner.setProviderSaved(id, saved, signal),
  };
  return {
    ...actual,
    seekerService,
    __reset: () => {
      inner = actual.createMockSeekerService({ delay: 0 });
    },
  };
});

// Zero-delay profile mock so the location provider seeds without a lingering
// timer. The default seed has no address, so the location starts unset.
vi.mock("@/features/profile/services/mock-profile-service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/profile/services/mock-profile-service")>();
  const inner = actual.createMockProfileService({ delay: 0 });
  return { ...actual, profileService: inner };
});

import { SeekerHomePage } from "@/features/seeker/home/seeker-home-page";
import { SeekerLocationProvider } from "@/features/seeker/location/seeker-location-context";
// biome-ignore lint/performance/noNamespaceImport: the test reads the mock-only __reset export.
import * as seekerServiceModule from "@/features/seeker/services/mock-seeker-service";

beforeEach(() => {
  (seekerServiceModule as unknown as { __reset: () => void }).__reset();
  navigateSpy.mockClear();
});

function renderHome() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <I18nextProvider i18n={createI18nInstance("en")}>
      <QueryClientProvider client={queryClient}>
        <SeekerLocationProvider>
          <SeekerHomePage />
        </SeekerLocationProvider>
      </QueryClientProvider>
    </I18nextProvider>,
  );
}

describe("SeekerHomePage", () => {
  it("renders discovery data from the backend boundary", async () => {
    renderHome();

    expect(screen.getByText("What do you need help with today?")).toBeInTheDocument();

    // Categories (scoped to the categories region, since provider cards also
    // label their primary category with the same words).
    const categories = await screen.findByRole("region", { name: "Popular categories" });
    expect(await within(categories).findByText("Electrical")).toBeInTheDocument();
    expect(within(categories).getByText("Cleaning")).toBeInTheDocument();

    // A category tile links to its localized detail route.
    expect(within(categories).getByRole("link", { name: electricalLinkName })).toHaveAttribute(
      "href",
      "/en/seeker/categories/electrical",
    );

    // Providers, with verification and rating only where the data supports it.
    const rafiqul = (await screen.findByText("Rafiqul Islam")).closest('[data-slot="card"]');
    expect(rafiqul).not.toBeNull();
    expect(within(rafiqul as HTMLElement).getByText("4.8")).toBeInTheDocument();
    const jahangir = screen.getByText("Jahangir Alam").closest('[data-slot="card"]');
    expect(jahangir).not.toBeNull();
    // The unrated provider shows no fabricated rating or price.
    expect(within(jahangir as HTMLElement).getByText("No reviews yet")).toBeInTheDocument();
    expect(within(jahangir as HTMLElement).getByText("Request a quote")).toBeInTheDocument();
  });

  it("saves and unsaves a provider", async () => {
    const user = userEvent.setup();
    renderHome();

    const card = (await screen.findByText("Rafiqul Islam")).closest(
      '[data-slot="card"]',
    ) as HTMLElement;
    const saveButton = within(card).getByRole("button", { name: "Save provider" });

    await user.click(saveButton);

    const savedButton = await within(card).findByRole("button", { name: "Remove from saved" });
    expect(savedButton).toHaveAttribute("aria-pressed", "true");

    await user.click(savedButton);
    expect(await within(card).findByRole("button", { name: "Save provider" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("submits the search to the seeker search route", async () => {
    const user = userEvent.setup();
    renderHome();

    await user.type(screen.getByRole("searchbox", { name: "Search for a service" }), "ac repair");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(navigateSpy).toHaveBeenCalledWith({ href: "/en/seeker/search?q=ac%20repair" });
  });
});
