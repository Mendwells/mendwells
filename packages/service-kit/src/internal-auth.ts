// Short-lived JWT between gateway and services - docs/02-architecture.md section 6, ADR-0009
import { UserRoleSchema } from "@mendwell/contracts";
import type { Context, MiddlewareHandler } from "hono";
import { sign, verify } from "hono/jwt";
import { z } from "zod";
import type { AppEnv } from "./app-factory";
import { INTERNAL_JWT_TTL_SECONDS } from "./constants";
import { AppError } from "./errors";

/** SYSTEM = another service; PUBLIC = a visitor who is not logged in. */
export const InternalRoleSchema = z.enum([...UserRoleSchema.options, "SYSTEM", "PUBLIC"]);
export type InternalRole = z.infer<typeof InternalRoleSchema>;

export const InternalClaimsSchema = z.object({
  iss: z.string().min(1),
  sub: z.string().min(1),
  role: InternalRoleSchema,
  rid: z.string().min(1),
});
export type InternalClaims = z.infer<typeof InternalClaimsSchema>;

// `hono/jwt` accepts a token without `exp`, so it is required here.
const TokenPayloadSchema = InternalClaimsSchema.extend({ iat: z.int(), exp: z.int() });
type TokenPayload = z.infer<typeof TokenPayloadSchema>;

export function signInternalJwt(
  claims: InternalClaims,
  secret: string,
  options: { issuedAt?: number; ttlSeconds?: number } = {},
): Promise<string> {
  const iat = options.issuedAt ?? Math.floor(Date.now() / 1000);
  const exp = iat + (options.ttlSeconds ?? INTERNAL_JWT_TTL_SECONDS);
  const { iss, sub, role, rid } = claims;
  return sign({ iss, sub, role, rid, iat, exp }, secret, "HS256");
}

/** One message for every reason, so a caller cannot learn why the token was refused. */
const unauthenticated = (cause?: unknown) =>
  new AppError("UNAUTHENTICATED", "Missing or invalid internal token", { cause });

export async function verifyInternalJwt(token: string, secret: string): Promise<TokenPayload> {
  try {
    // iat is not compared with our clock: services on different machines may differ by seconds.
    // The 60 second `exp` is what limits the token.
    const payload = await verify(token, secret, { alg: "HS256", iat: false });
    return TokenPayloadSchema.parse(payload);
  } catch (cause) {
    throw unauthenticated(cause);
  }
}

export function internalAuth(options: {
  secret: string;
  allowedIssuers?: string[];
}): MiddlewareHandler<AppEnv> {
  const { secret, allowedIssuers } = options;
  return async (c, next) => {
    const token = /^Bearer +(\S+)$/i.exec(c.req.header("Authorization") ?? "")?.[1];
    if (!token) throw unauthenticated();

    const { iss, sub, role, rid } = await verifyInternalJwt(token, secret);
    if (allowedIssuers && !allowedIssuers.includes(iss)) throw forbidden();

    c.set("internal", { iss, sub, role, rid });
    await next();
  };
}

const forbidden = () => new AppError("FORBIDDEN", "Not allowed");

function claimsOf(c: Context<AppEnv>): InternalClaims {
  // Undefined when internalAuth() did not run before this middleware.
  const claims = c.get("internal") as InternalClaims | undefined;
  if (!claims) throw unauthenticated();
  return claims;
}

/** Only these services may call the route, e.g. `requireIssuer("repair")`. */
export function requireIssuer(...issuers: string[]): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    if (!issuers.includes(claimsOf(c).iss)) throw forbidden();
    await next();
  };
}

/** Only these roles may call the route. PUBLIC and SYSTEM pass only when listed. */
export function requireRole(...roles: InternalRole[]): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    if (!roles.includes(claimsOf(c).role)) throw forbidden();
    await next();
  };
}
