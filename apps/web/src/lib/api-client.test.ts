import { GetMeResponseSchema, LoginResponseSchema } from "@mendwell/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "./api-client";

const sampleUser = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Dev Admin",
  email: "admin@example.test",
  role: "ADMIN" as const,
};

function mockFetch(impl: typeof fetch) {
  const spy = vi.fn(impl);
  vi.stubGlobal("fetch", spy);
  return spy;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("apiRequest", () => {
  it("parses a 2xx response with the schema and builds /api/v1 URL with defined query params", async () => {
    const fetchMock = mockFetch(async () => jsonResponse(sampleUser, 200));

    const result = await apiRequest("GET", "/auth/me", GetMeResponseSchema, {
      query: { page: 1, active: true, q: "click", omitted: undefined },
    });

    expect(result).toEqual(sampleUser);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/api/v1/auth/me?page=1&active=true&q=click");
    expect(init?.method).toBe("GET");
    expect(init?.body).toBeUndefined();
    expect(new Headers(init?.headers).get("Accept")).toBe("application/json");
    expect(new Headers(init?.headers).get("Content-Type")).toBeNull();
  });

  it("serializes JSON body and sets Content-Type when body is provided", async () => {
    const fetchMock = mockFetch(async () => jsonResponse(sampleUser, 200));

    const result = await apiRequest("POST", "/auth/login", LoginResponseSchema, {
      body: { email: "admin@example.test", password: "secret" },
    });

    expect(result).toEqual(sampleUser);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/api/v1/auth/login");
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe(JSON.stringify({ email: "admin@example.test", password: "secret" }));
    expect(new Headers(init?.headers).get("Content-Type")).toBe("application/json");
  });

  it("returns undefined on 204 when schema is null without reading the body", async () => {
    const fetchMock = mockFetch(async () => new Response(null, { status: 204 }));

    const result = await apiRequest("POST", "/auth/logout", null);

    expect(result).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/v1/auth/logout");
  });

  it("converts a valid error envelope (400/401) into ApiError with full fields", async () => {
    const details = [{ in: "json", path: "email", message: "Invalid email" }];
    mockFetch(async () =>
      jsonResponse(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid input",
            details,
            requestId: "req-400",
          },
        },
        400,
      ),
    );

    await expect(apiRequest("POST", "/auth/login", LoginResponseSchema)).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Invalid input",
      details,
      requestId: "req-400",
    });

    mockFetch(async () =>
      jsonResponse(
        {
          error: {
            code: "UNAUTHENTICATED",
            message: "Login required",
            requestId: "req-401",
          },
        },
        401,
      ),
    );

    const err = await apiRequest("GET", "/auth/me", GetMeResponseSchema).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({
      status: 401,
      code: "UNAUTHENTICATED",
      message: "Login required",
      details: undefined,
      requestId: "req-401",
    });
  });

  it("throws ApiError with INVALID_RESPONSE when a 2xx payload does not match the schema", async () => {
    mockFetch(async () => jsonResponse({ nope: 1 }, 200));

    const err = await apiRequest("GET", "/auth/me", GetMeResponseSchema).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({
      status: 200,
      code: "INVALID_RESPONSE",
    });
  });

  it("throws ApiError with INVALID_RESPONSE when an error response is HTML or not an error envelope", async () => {
    mockFetch(
      async () =>
        new Response("<html><body>502 Bad Gateway</body></html>", {
          status: 502,
          headers: { "Content-Type": "text/html" },
        }),
    );

    await expect(apiRequest("GET", "/auth/me", GetMeResponseSchema)).rejects.toMatchObject({
      name: "ApiError",
      status: 502,
      code: "INVALID_RESPONSE",
    });

    mockFetch(async () => jsonResponse({ unexpected: "shape" }, 500));

    await expect(apiRequest("GET", "/auth/me", GetMeResponseSchema)).rejects.toMatchObject({
      name: "ApiError",
      status: 500,
      code: "INVALID_RESPONSE",
    });
  });

  it("throws ApiError with status 0 and NETWORK_ERROR without retrying when fetch rejects", async () => {
    const fetchMock = mockFetch(async () => {
      throw new TypeError("fetch failed");
    });

    const err = await apiRequest("GET", "/auth/me", GetMeResponseSchema).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({
      status: 0,
      code: "NETWORK_ERROR",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
