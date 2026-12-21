import type { ApiResponse } from "@/types/api";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    code = "REQUEST_FAILED",
    details?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest<T>(
  url: string,
  init?: RequestInit
): Promise<{ data: T; message?: string }> {
  const isFormData =
    typeof FormData !== "undefined" && init?.body instanceof FormData;

  const headers = new Headers(init?.headers);
  if (!isFormData && init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: "same-origin",
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | null;

  if (!response.ok || !payload || !payload.success) {
    const err = payload && !payload.success ? payload.error : null;
    throw new ApiClientError(
      err?.message || `Request failed (${response.status})`,
      response.status,
      err?.code || "REQUEST_FAILED",
      err?.details
    );
  }

  return {
    data: payload.data,
    message: payload.message,
  };
}
