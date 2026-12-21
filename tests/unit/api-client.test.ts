import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { ApiError, apiRequest } from "@/services/api-client";

describe("apiRequest", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_LOKNIBO_ENV", "development");
    vi.stubEnv("VITE_APP_URL", "http://localhost:3000");
    vi.stubEnv("VITE_API_BASE_URL", "https://api.example.test");
    vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends JSON with credentials and validates the response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ id: "worker-1" }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiRequest("/workers/search", z.object({ id: z.string() }), {
      body: { serviceArea: "Dhaka" },
      method: "POST",
    });

    expect(result).toEqual({ id: "worker-1" });
    expect(fetchMock).toHaveBeenCalledWith(
      new URL("https://api.example.test/workers/search"),
      expect.objectContaining({
        body: JSON.stringify({ serviceArea: "Dhaka" }),
        credentials: "include",
        method: "POST",
      }),
    );
  });

  it("normalizes API errors without exposing response details", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          { code: "FORBIDDEN", message: "Access denied." },
          {
            status: 403,
          },
        ),
      ),
    );

    await expect(apiRequest("/private", z.unknown())).rejects.toEqual(
      new ApiError("Access denied.", 403, "FORBIDDEN"),
    );
  });

  it("rejects responses that do not match the contract", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: 42 })));

    await expect(apiRequest("/profile", z.object({ id: z.string() }))).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
      status: 200,
    });
  });
});
