import { describe, expect, it } from "vitest";
import { createApp, REQUEST_ID_HEADER } from "../src/index";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

async function send(incoming?: string, trustIncomingRequestId?: boolean) {
  const app = createApp({ service: "customer", trustIncomingRequestId, log: () => {} });
  app.get("/rid", (c) => c.text(c.var.requestId));
  const res = await app.request("/rid", {
    headers: incoming === undefined ? {} : { [REQUEST_ID_HEADER]: incoming },
  });
  return { header: res.headers.get(REQUEST_ID_HEADER), variable: await res.text() };
}

describe("requestId", () => {
  it("keeps a well-formed incoming id", async () => {
    expect(await send("req_1.a:b-C")).toEqual({ header: "req_1.a:b-C", variable: "req_1.a:b-C" });
  });

  it("creates a new id when there is none", async () => {
    const first = await send();
    expect(first.header).toMatch(UUID);
    expect(first.variable).toBe(first.header);
    expect((await send()).header).not.toBe(first.header);
  });

  // A header with a real line break cannot even be built: the Headers class throws.
  it.each([
    ["a space", "has space"],
    ["200 characters", "x".repeat(200)],
    ["an escaped line break", "a\\nb"],
    ["JSON", '{"level":"error"}'],
  ])("replaces an id with %s", async (_name, incoming) => {
    expect((await send(incoming)).header).toMatch(UUID);
  });

  it("always replaces the id when incoming ids are not trusted", async () => {
    expect((await send("valid-id", false)).header).toMatch(UUID);
  });

  it("covers handlers that return a raw Response", async () => {
    const app = createApp({ service: "customer", log: () => {} });
    app.get("/raw", () => new Response("raw"));
    const res = await app.request("/raw", { headers: { [REQUEST_ID_HEADER]: "rid-1" } });
    expect(res.headers.get(REQUEST_ID_HEADER)).toBe("rid-1");
  });
});
