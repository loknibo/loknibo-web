import { render, screen } from "@testing-library/react";
import { useState } from "react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";

import type { RequestDraftItem } from "@/features/seeker/requests/request-form";
import { ServiceSelector } from "@/features/seeker/requests/service-selector";
import type { ProviderServiceOffering, ServiceCatalogEntry } from "@/features/seeker/types";
import { createI18nInstance } from "@/i18n/config";

function entry(
  slug: string,
  categorySlug: string,
  subcategorySlug: string | null,
  keywords: string[] = [],
): ServiceCatalogEntry {
  return {
    id: `svc-${slug}`,
    slug,
    categorySlug,
    subcategorySlug,
    keywords: { en: keywords, bn: [] },
  };
}

const catalog: ServiceCatalogEntry[] = [
  entry("wiring", "electrical", "wiring"),
  entry("leak-repair", "plumbing", "leaks", ["pani leak"]),
  entry("tap-installation", "plumbing", "fittings"),
  entry("home-cleaning", "cleaning", "residential"),
];

function offering(id: string, serviceSlug: string, categorySlug: string): ProviderServiceOffering {
  return {
    id,
    providerId: "prov-1",
    serviceSlug,
    categorySlug,
    pricingType: "fixed",
    price: 600,
    priceUnit: "visit",
    description: null,
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

type HarnessProps = {
  mode?: "direct" | "open";
  catalog?: ServiceCatalogEntry[];
  offerings?: ProviderServiceOffering[];
  providerName?: string | null;
};

function Harness({
  mode = "open",
  catalog: catalogProp = catalog,
  offerings = [],
  providerName = null,
}: HarnessProps) {
  const [items, setItems] = useState<RequestDraftItem[]>([]);
  return (
    <I18nextProvider i18n={createI18nInstance("en")}>
      <ServiceSelector
        catalog={mode === "open" ? catalogProp : undefined}
        initialCategory={null}
        items={items}
        locale="en"
        mode={mode}
        offerings={offerings}
        onAdd={(item) => setItems((prev) => [...prev, item])}
        onNoteChange={(key, note) =>
          setItems((prev) => prev.map((item) => (item.key === key ? { ...item, note } : item)))
        }
        onRemove={(key) => setItems((prev) => prev.filter((item) => item.key !== key))}
        providerName={providerName}
        showErrors={false}
      />
    </I18nextProvider>
  );
}

describe("ServiceSelector", () => {
  it("selects a service and shows it in the tray", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const row = screen.getByRole("button", { name: "Leak repair" });
    expect(row).toHaveAttribute("aria-pressed", "false");
    await user.click(row);

    expect(screen.getByRole("button", { name: "Leak repair" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // The tray appears with a count.
    expect(screen.getByText("1 selected")).toBeInTheDocument();
  });

  it("adds an optional note under a selected service", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: "Leak repair" }));
    await user.click(screen.getByRole("button", { name: "Add a note" }));

    const note = screen.getByRole("textbox", { name: "Note for Leak repair" });
    await user.type(note, "It's the bedroom pipe");
    expect(screen.getByRole("textbox", { name: "Note for Leak repair" })).toHaveValue(
      "It's the bedroom pipe",
    );
  });

  it("matches services by colloquial keyword", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.type(screen.getByRole("searchbox"), "pani leak");
    // Keyword 'pani leak' maps to Leak repair; the unrelated Wiring row is gone.
    expect(screen.getByText("Leak repair")).toBeInTheDocument();
    expect(screen.queryByText("Wiring repair")).not.toBeInTheDocument();
  });

  it("offers a custom item when nothing matches and adds it", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.type(screen.getByRole("searchbox"), "zzzznothing");
    await user.click(
      screen.getByRole("button", { name: 'Request "zzzznothing" as a custom service' }),
    );

    const input = screen.getByRole("textbox", { name: "What do you need?" });
    await user.clear(input);
    await user.type(input, "CCTV camera setup");
    await user.click(screen.getByRole("button", { name: "Add to request" }));

    expect(screen.getByText("Described by you")).toBeInTheDocument();
    expect(screen.getAllByText("CCTV camera setup").length).toBeGreaterThan(0);
    expect(screen.getByText("Custom")).toBeInTheDocument();
  });

  it("shows provider offerings with pricing in direct mode and no tiles", () => {
    render(
      <Harness
        mode="direct"
        offerings={[offering("off-1", "ac-servicing", "ac-cooling")]}
        providerName="Rafiqul Islam"
      />,
    );
    expect(screen.getByText("AC servicing & cleaning")).toBeInTheDocument();
    // No category tiles in direct mode.
    expect(screen.queryByText("All categories")).not.toBeInTheDocument();
  });

  it("uses a category tile grid with drill-in above the inline threshold", async () => {
    const user = userEvent.setup();
    const bigCatalog: ServiceCatalogEntry[] = Array.from({ length: 9 }, (_value, index) =>
      entry(`service-${index}`, `category-${index}`, null),
    );
    render(<Harness catalog={bigCatalog} />);

    // 9 categories -> tiles, not inline sections.
    const firstTile = screen.getByRole("button", { name: "category-0, 1 service" });
    await user.click(firstTile);
    // Drilled into a category: the back affordance appears.
    expect(screen.getByRole("button", { name: "All categories" })).toBeInTheDocument();
  });
});
