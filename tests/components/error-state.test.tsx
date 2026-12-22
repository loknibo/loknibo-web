import { fireEvent, render, screen } from "@testing-library/react";

import { describe, expect, it, vi } from "vitest";

import { ErrorState } from "@/components/common/error-state";

describe("ErrorState", () => {
  it("announces the error and supports dismissal", () => {
    const onDismiss = vi.fn();
    render(
      <ErrorState
        dismissLabel="Dismiss error"
        message="The request failed."
        onDismiss={onDismiss}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("The request failed.");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss error" }));

    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("renders and invokes an optional action", () => {
    const onRetry = vi.fn();
    render(
      <ErrorState
        action={{ label: "Try again", onClick: onRetry }}
        dismissLabel="Dismiss error"
        message="The request failed."
        onDismiss={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledOnce();
  });
});
