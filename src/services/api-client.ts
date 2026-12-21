import type { ZodType } from "zod";

import { getClientEnvironment } from "@/lib/env";

const leadingSlashPattern = /^\//;

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

type ErrorPayload = {
  code?: string;
  message?: string;
};

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

function normalizeErrorPayload(payload: unknown): ErrorPayload {
  if (!payload || typeof payload !== "object") {
    return {};
  }

  const candidate = payload as Record<string, unknown>;
  return {
    code: typeof candidate.code === "string" ? candidate.code : undefined,
    message: typeof candidate.message === "string" ? candidate.message : undefined,
  };
}

export async function apiRequest<T>(
  path: string,
  responseSchema: ZodType<T>,
  options: RequestOptions = {},
): Promise<T> {
  const { apiBaseUrl } = getClientEnvironment();
  const url = new URL(path.replace(leadingSlashPattern, ""), `${apiBaseUrl}/`);
  const headers = new Headers(options.headers);

  if (options.body !== undefined) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(url, {
    ...options,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    credentials: "include",
    headers,
  });

  const payload: unknown = await readResponse(response);

  if (!response.ok) {
    const normalized = normalizeErrorPayload(payload);
    throw new ApiError(
      normalized.message ?? `Request failed with status ${response.status}.`,
      response.status,
      normalized.code,
    );
  }

  const parsed = responseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError(
      "The API returned an unexpected response.",
      response.status,
      "INVALID_RESPONSE",
    );
  }

  return parsed.data;
}

function readResponse(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return Promise.resolve(undefined);
  }

  const contentType = response.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    return response.json();
  }

  return response.text();
}
