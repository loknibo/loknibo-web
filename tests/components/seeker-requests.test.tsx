import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createI18nInstance } from "@/i18n/config";

const { navigateSpy, params } = vi.hoisted(() => ({
  navigateSpy: vi.fn(() => Promise.resolve()),
  params: { requestId: "req-1001" },
}));

// SeekerLink navigates through the router; the detail page reads its id from
// the route. Stub both so the pages render without a real router tree.
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    useRouter: () => ({ navigate: navigateSpy }),
    getRouteApi: () => ({ useParams: () => params }),
  };
});

// Zero-delay request mock so the queries resolve immediately while exercising
// the real seed and transition logic.
vi.mock("@/features/seeker/requests/mock-request-service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/seeker/requests/mock-request-service")>();
  let inner = actual.createMockRequestService({ delay: 0 });
  const requestService: typeof actual.requestService = {
    createRequest: (input, signal) => inner.createRequest(input, signal),
    listRequests: (signal) => inner.listRequests(signal),
    getRequest: (id, signal) => inner.getRequest(id, signal),
    cancelRequest: (id, signal) => inner.cancelRequest(id, signal),
    acceptQuote: (id, signal) => inner.acceptQuote(id, signal),
    confirmCompletion: (id, signal) => inner.confirmCompletion(id, signal),
  };
  return {
    ...actual,
    requestService,
    __reset: (seed: boolean) => {
      inner = actual.createMockRequestService({ delay: 0, seed });
    },
  };
});

// biome-ignore lint/performance/noNamespaceImport: the test reads the mock-only __reset export.
import * as requestServiceModule from "@/features/seeker/requests/mock-request-service";
import { SeekerRequestDetailsPage } from "@/features/seeker/requests/seeker-request-detail-page";
import { SeekerRequestsPage } from "@/features/seeker/requests/seeker-requests-page";

function reset(seed: boolean) {
  (requestServiceModule as unknown as { __reset: (seed: boolean) => void }).__reset(seed);
}

beforeEach(() => {
  navigateSpy.mockClear();
  params.requestId = "req-1001";
});

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <I18nextProvider i18n={createI18nInstance("en")}>
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    </I18nextProvider>,
  );
}

describe("SeekerRequestsPage", () => {
  it("groups seeded requests and shows their status", async () => {
    reset(true);
    renderWithProviders(<SeekerRequestsPage />);

    expect(await screen.findByText("Quote received")).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Active" })).toBeInTheDocument();
    expect(screen.getByText("Open request")).toBeInTheDocument();
  });

  it("shows an empty state when there are no requests", async () => {
    reset(false);
    renderWithProviders(<SeekerRequestsPage />);

    expect(await screen.findByText("No requests yet")).toBeInTheDocument();
  });
});

describe("SeekerRequestDetailsPage", () => {
  it("accepts a quote and advances the request to in progress", async () => {
    reset(true);
    params.requestId = "req-1001";
    const user = userEvent.setup();
    renderWithProviders(<SeekerRequestDetailsPage />);

    expect(await screen.findByText("Quote")).toBeInTheDocument();
    const acceptButton = await screen.findByRole("button", { name: "Accept quote" });
    await user.click(acceptButton);

    // After acceptance the only available action is confirming completion.
    expect(await screen.findByRole("button", { name: "Confirm completion" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Accept quote" })).not.toBeInTheDocument();
  });
});
