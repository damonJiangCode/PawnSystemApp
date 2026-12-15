import { vi } from "vitest";

type FetchHandler = (url: URL, init: RequestInit) => Promise<Response>;

// requestJson always calls fetch with a URL and an init object,
// so tests can use these narrower types.
export function mockFetch(handler: FetchHandler) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation((input, init) => handler(input as URL, init ?? {}));
}
