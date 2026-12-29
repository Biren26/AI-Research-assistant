import axios, { AxiosError } from "axios";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface FastApiValidationItem {
  msg: string;
  loc?: (string | number)[];
}

type FastApiErrorBody = { detail?: string | FastApiValidationItem[] };

const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL && typeof window !== "undefined") {
  console.error("NEXT_PUBLIC_API_URL is not set. Copy .env.example to .env.local.");
}

export const apiClient = axios.create({
  baseURL,
  // The session lives in an httpOnly cookie set by the API.
  withCredentials: true,
  timeout: 30_000,
});

let unauthorizedHandler: (() => void) | null = null;

/** Lets the auth context react when a protected request returns 401. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export function isAbort(error: unknown): boolean {
  return axios.isCancel(error);
}

function messageFor(status: number, detail: FastApiErrorBody["detail"]): string {
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(". ");
  }

  switch (status) {
    case 401:
      return detail ?? "Your session has expired. Please sign in again.";
    case 403:
      return detail ?? "You do not have permission to do that.";
    case 404:
      return detail ?? "The requested item was not found.";
    case 409:
      return detail ?? "This action conflicts with the current state.";
    default:
      return status >= 500
        ? "The server ran into a problem. Please try again shortly."
        : (detail ?? "The request could not be completed.");
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<FastApiErrorBody>) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (!error.response) {
      return Promise.reject(
        new ApiError("Cannot reach the server. Check your connection and try again.", 0),
      );
    }

    const { status, data } = error.response;
    const url = error.config?.url ?? "";
    const isCredentialCheck = /^\/auth\/(login|register|me)/.test(url);

    if (status === 401 && !isCredentialCheck) {
      unauthorizedHandler?.();
    }

    return Promise.reject(new ApiError(messageFor(status, data?.detail), status));
  },
);

export function errorMessage(error: unknown, fallback = "Something went wrong."): string {
  return error instanceof Error ? error.message : fallback;
}
