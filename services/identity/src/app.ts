// The app without a port, so tests can call app.request(). index.ts opens the port.
import { createApp } from "@mendwell/service-kit";
import { checkDb } from "./db/index";
import { env } from "./env";
import { authRouter } from "./modules/auth/auth.route";
import { usersRouter } from "./modules/users/users.route";

// Every path except /health requires an internal JWT.
export const app = createApp({
  service: "identity",
  internalJwtSecret: env.INTERNAL_JWT_SECRET,
  checkDb,
});

// Mount module routers here: app.route("/", someRouter) - docs/02-architecture.md section 5.1
app.route("/", authRouter);
app.route("/", usersRouter);
