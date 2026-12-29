import { cleanup } from "@testing-library/react";

import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

afterEach(cleanup);

// jsdom does not implement ResizeObserver. This minimal stand-in lets
// components that measure their own layout (e.g. overflow detection) mount
// without crashing; it does not simulate later size changes.
if (typeof globalThis.ResizeObserver === "undefined") {
  class ResizeObserverStub {
    observe() {
      // No-op: this stub never fires resize callbacks.
    }
    unobserve() {
      // No-op: nothing is tracked to stop observing.
    }
    disconnect() {
      // No-op: there is no subscription to tear down.
    }
  }

  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}

// jsdom does not implement elementFromPoint, which input-otp calls on a timer
// to manage its caret. Returning null keeps the OTP input from throwing in the
// test environment without affecting behaviour.
if (typeof document !== "undefined" && typeof document.elementFromPoint !== "function") {
  document.elementFromPoint = () => null;
}
