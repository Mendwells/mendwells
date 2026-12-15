import { describe, expect, it } from "vitest";
import { UserRoleSchema } from "../src/index";

describe("UserRoleSchema", () => {
  it("lists the roles of docs/03-database.md section 2", () => {
    expect(UserRoleSchema.options).toEqual(["ADMIN", "STAFF", "TECHNICIAN"]);
  });

  it("rejects roles that only exist inside internal JWTs", () => {
    expect(UserRoleSchema.safeParse("SYSTEM").success).toBe(false);
    expect(UserRoleSchema.safeParse("PUBLIC").success).toBe(false);
  });
});
