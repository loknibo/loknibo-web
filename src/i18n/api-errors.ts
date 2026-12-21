type ApiErrorDetails = {
  code?: string;
  status?: number;
};

export function getApiErrorTranslationKey({ code, status }: ApiErrorDetails) {
  if (status === 401) {
    return "errors:unauthorized" as const;
  }

  if (status === 403) {
    return "errors:forbidden" as const;
  }

  if (status === 0 || code === "NETWORK_ERROR") {
    return "errors:network" as const;
  }

  if (code === "UNAUTHENTICATED" || code === "UNAUTHORIZED") {
    return "errors:unauthorized" as const;
  }

  if (code === "FORBIDDEN") {
    return "errors:forbidden" as const;
  }

  return "errors:unknown" as const;
}
