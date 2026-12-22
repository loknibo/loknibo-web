import { fireEvent, render, screen } from "@testing-library/react";

import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders and handles activation", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Continue</Button>);

    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not activate when disabled", () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Continue
      </Button>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it("preserves button content width while showing a loading spinner", () => {
    render(
      <Button isLoading onClick={vi.fn()}>
        Continue
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Loading" });
    const content = screen.getByText("Continue");

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(content).toHaveClass("invisible");
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
});
