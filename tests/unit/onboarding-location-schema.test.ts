import { describe, expect, it } from "vitest";

import { onboardingLocationSchema } from "@/features/onboarding/schemas";

describe("onboarding location schema", () => {
  it("accepts a browser geolocation point", () => {
    const result = onboardingLocationSchema.safeParse({
      method: "current",
      latitude: 23.8103,
      longitude: 90.4125,
      address: "Dhaka, Bangladesh",
      placeId: "abc123",
      capturedAt: "2026-12-30T00:00:00.000Z",
    });

    expect(result.success).toBe(true);
  });

  it("accepts a Places search selection with a null placeId", () => {
    const result = onboardingLocationSchema.safeParse({
      method: "search",
      latitude: 23.75,
      longitude: 90.39,
      address: "Dhanmondi, Dhaka",
      placeId: null,
      capturedAt: "2026-12-30T00:00:00.000Z",
    });

    expect(result.success).toBe(true);
  });

  it("accepts the plain text manual fallback", () => {
    const result = onboardingLocationSchema.safeParse({
      method: "manual",
      area: "Mirpur",
    });

    expect(result.success).toBe(true);
  });

  it("rejects coordinates outside the valid range", () => {
    const result = onboardingLocationSchema.safeParse({
      method: "current",
      latitude: 200,
      longitude: 90.4125,
      address: null,
      placeId: null,
      capturedAt: "2026-12-30T00:00:00.000Z",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a coordinate point missing its address field", () => {
    const result = onboardingLocationSchema.safeParse({
      method: "search",
      latitude: 23.75,
      longitude: 90.39,
      placeId: null,
      capturedAt: "2026-12-30T00:00:00.000Z",
    });

    expect(result.success).toBe(false);
  });
});
