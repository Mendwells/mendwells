// Opens the port. Keep everything else in app.ts.
import { startServer } from "@mendwell/service-kit";
import { app } from "./app";
import { env } from "./env";

startServer(app, { service: "gateway", port: env.PORT });
