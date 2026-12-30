import { render, screen, within } from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";

import { ProviderGallery } from "@/features/seeker/components/provider-gallery";
import type { ProviderPortfolioItem } from "@/features/seeker/types";
import { createI18nInstance } from "@/i18n/config";

function item(overrides: Partial<ProviderPortfolioItem>): ProviderPortfolioItem {
  return {
    id: "pf-1",
    providerId: "prov-1",
    offeringId: null,
    serviceSlug: null,
    categorySlug: null,
    mediaType: "image",
    mediaUrl: "https://example.test/image-full.jpg",
    thumbnailUrl: "https://example.test/image-thumb.jpg",
    title: null,
    description: null,
    displayOrder: 1,
    createdAt: "2026-02-01T00:00:00.000Z",
    updatedAt: "2026-02-01T00:00:00.000Z",
    ...overrides,
  };
}

function renderGallery(items: ProviderPortfolioItem[]) {
  return render(
    <I18nextProvider i18n={createI18nInstance("en")}>
      <ProviderGallery items={items} />
    </I18nextProvider>,
  );
}

const sampleItems: ProviderPortfolioItem[] = [
  item({
    id: "pf-img",
    mediaType: "image",
    title: "Panel rewire",
    serviceSlug: "wiring",
    categorySlug: "electrical",
    displayOrder: 1,
  }),
  item({
    id: "pf-vid",
    mediaType: "video",
    title: "Service walkthrough",
    mediaUrl: "https://example.test/clip.mp4",
    thumbnailUrl: "https://example.test/clip-poster.jpg",
    displayOrder: 2,
  }),
];

describe("ProviderGallery", () => {
  it("renders nothing when there is no published media", () => {
    const { container } = renderGallery([]);
    expect(container).toBeEmptyDOMElement();
  });

  it("lazily loads thumbnails and shows the resolved service on an item", () => {
    const { container } = renderGallery(sampleItems);
    // Thumbnails are decorative (the button carries the accessible name), so
    // they are queried as elements rather than by the img role.
    const thumbnails = Array.from(container.querySelectorAll("img"));
    expect(thumbnails.length).toBeGreaterThanOrEqual(2);
    expect(thumbnails.every((img) => img.getAttribute("loading") === "lazy")).toBe(true);
    // The service name resolves from the associated offering's slug.
    expect(screen.getByText("Wiring repair")).toBeInTheDocument();
  });

  it("filters to videos only when both media types are present", async () => {
    const user = userEvent.setup();
    renderGallery(sampleItems);

    // Both items are visible under "All".
    expect(screen.getByRole("button", { name: "View Panel rewire" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "View Service walkthrough" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Videos" }));

    expect(screen.queryByRole("button", { name: "View Panel rewire" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "View Service walkthrough" })).toBeInTheDocument();
  });

  it("opens a lightbox dialog with the full-size image when a thumbnail is activated", async () => {
    const user = userEvent.setup();
    renderGallery(sampleItems);

    await user.click(screen.getByRole("button", { name: "View Panel rewire" }));

    const dialog = await screen.findByRole("dialog");
    const full = within(dialog).getByRole("img");
    expect(full).toHaveAttribute("src", "https://example.test/image-full.jpg");
    // Navigation is available because more than one item is in view.
    expect(within(dialog).getByRole("button", { name: "Next" })).toBeInTheDocument();
  });

  it("does not render a filter when only one media type is present", () => {
    renderGallery([sampleItems[0]]);
    expect(screen.queryByRole("button", { name: "Videos" })).not.toBeInTheDocument();
  });
});
