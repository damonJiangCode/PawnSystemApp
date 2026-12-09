// `env` is undefined outside Vite (Node tests), so fall back to the dev server.
export const API_BASE_URL: string =
  import.meta.env?.VITE_API_BASE_URL || "http://localhost:3000";

export const apiUrl = (path: string, baseUrl = API_BASE_URL) =>
  new URL(`${baseUrl.replace(/\/$/, "")}${path}`);

// The server decides the photo's URL; only its address is added here.
export const getImageSrc = (imageUrl?: string | null) =>
  imageUrl ? apiUrl(imageUrl).toString() : null;

export const jsonBody = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// The server answered with an error status. `field` names the input it rejected, if any.
// A request that never reached the server throws a plain Error instead.
export class ApiError extends Error {
  readonly status: number;
  readonly field?: string;

  constructor(message: string, status: number, field?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.field = field;
  }
}

export async function requestJson<T>(
  url: URL,
  init: RequestInit & { timeoutMs?: number } = {},
): Promise<T> {
  // Aborts on the caller's signal or after timeoutMs, whichever comes first.
  const { timeoutMs = 15000, ...rest } = init;
  const timeout = AbortSignal.timeout(timeoutMs);
  const signal = init.signal
    ? AbortSignal.any([init.signal, timeout])
    : timeout;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      signal,
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Check the backend connection.",
    );
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message = body?.message;
    throw new ApiError(
      Array.isArray(message)
        ? message.join("; ")
        : typeof message === "string"
          ? message
          : "Unable to complete the request.",
      response.status,
      typeof body?.field === "string" ? body.field : undefined,
    );
  }

  // 204 has no body to parse.
  if (response.status === 204) return undefined as T;

  return response.json() as Promise<T>;
}
