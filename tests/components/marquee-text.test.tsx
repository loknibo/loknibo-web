import { fireEvent, render, screen } from "@testing-library/react";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MarqueeText } from "@/components/ui/marquee-text";

// jsdom performs no real layout, so scrollWidth/clientWidth are always 0.
// Stub them per data-slot so overflow can be simulated deterministically.
let mockTextScrollWidth = 0;
let mockContainerClientWidth = 0;
let originalScrollWidth: PropertyDescriptor | undefined;
let originalClientWidth: PropertyDescriptor | undefined;

beforeEach(() => {
  mockTextScrollWidth = 0;
  mockContainerClientWidth = 0;
  originalScrollWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollWidth");
  originalClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");

  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    configurable: true,
    get(this: HTMLElement) {
      return this.dataset.slot === "marquee-text" ? mockTextScrollWidth : 0;
    },
  });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get(this: HTMLElement) {
      return this.dataset.slot === "marquee-container" ? mockContainerClientWidth : 0;
    },
  });
});

afterEach(() => {
  if (originalScrollWidth) {
    Object.defineProperty(HTMLElement.prototype, "scrollWidth", originalScrollWidth);
  }
  if (originalClientWidth) {
    Object.defineProperty(HTMLElement.prototype, "clientWidth", originalClientWidth);
  }
});

describe("MarqueeText", () => {
  it("renders the full text as its accessible title even while visually clipped", () => {
    mockTextScrollWidth = 400;
    mockContainerClientWidth = 120;
    const longWord = "Supercalifragilisticexpialidociouschowdhuryrahmanhossainmiah";

    render(<MarqueeText text={longWord} />);

    const container = screen.getByTitle(longWord);
    expect(container).toHaveTextContent(longWord);
    // At rest, the text element clips to the container and shows an ellipsis.
    const textEl = container.querySelector('[data-slot="marquee-text"]');
    expect(textEl).toHaveClass("overflow-hidden", "text-ellipsis", "max-w-full");
  });

  it("does not clip or animate when the text already fits", () => {
    mockTextScrollWidth = 80;
    mockContainerClientWidth = 200;

    render(<MarqueeText text="Short name" />);

    const container = screen.getByTitle("Short name");
    const textEl = container.querySelector('[data-slot="marquee-text"]');
    expect(textEl).toHaveClass("max-w-full", "overflow-hidden", "text-ellipsis");

    fireEvent.mouseEnter(container);
    // No overflow was measured, so hovering must not switch into the
    // unclamped, sliding layout.
    expect(textEl).toHaveClass("max-w-full", "overflow-hidden", "text-ellipsis");
  });

  it("switches to the unclamped sliding layout on hover when overflowing", () => {
    mockTextScrollWidth = 400;
    mockContainerClientWidth = 120;

    const { container: root } = render(<MarqueeText text="A very long overflowing name" />);
    const container = root.querySelector('[data-slot="marquee-container"]');
    if (!container) {
      throw new Error("marquee container not found");
    }
    const textEl = container.querySelector('[data-slot="marquee-text"]');

    expect(textEl).toHaveClass("max-w-full", "overflow-hidden", "text-ellipsis");

    fireEvent.mouseEnter(container);

    expect(textEl).not.toHaveClass("max-w-full");
    expect(textEl).not.toHaveClass("overflow-hidden");
    expect(textEl).not.toHaveClass("text-ellipsis");

    fireEvent.mouseLeave(container);

    expect(textEl).toHaveClass("max-w-full", "overflow-hidden", "text-ellipsis");
  });
});
