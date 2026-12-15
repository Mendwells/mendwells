// Opens the port. Keep everything else in app.ts.
import { startServer } from "@mendwell/service-kit";
import { app } from "./app";
import { pool } from "./db/index";
import { env } from "./env";

startServer(app, { service: "inventory", port: env.PORT, onShutdown: () => pool.end() });
