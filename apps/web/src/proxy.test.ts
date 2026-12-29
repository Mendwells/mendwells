import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, proxy } from "./proxy";

const isGuarded = (url: string) => unstable_doesMiddlewareMatch({ config, nextConfig: {}, url });

describe("route guard", () => {
  it.each(["/", "/tickets", "/loginx", "/trackx"])("guards %s", (url) => {
    expect(isGuarded(url)).toBe(true);
  });

  it.each(["/login", "/track/abc", "/api/v1/auth/me", "/icons/roles/admin.svg"])(
    "leaves %s open",
    (url) => {
      expect(isGuarded(url)).toBe(false);
    },
  );

  it("sends visitors without a session cookie to /login", () => {
    const response = proxy(new NextRequest("http://localhost:3000/tickets"));
    expect(response.headers.get("location")).toBe("http://localhost:3000/login");
  });

  it("lets visitors with a session cookie through", () => {
    const request = new NextRequest("http://localhost:3000/tickets", {
      headers: { cookie: "mw_session=x" },
    });
    expect(proxy(request).headers.get("location")).toBeNull();
  });
});
