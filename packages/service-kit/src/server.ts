// Opens the port and closes cleanly on SIGINT/SIGTERM. Only services' index.ts use this.
import { type ServerType, serve } from "@hono/node-server";
import type { ServiceName } from "./constants";

/** How long open requests may take to finish before their connections are cut. */
const SHUTDOWN_GRACE_MS = 5000;

/** Stops accepting requests, waits for open ones, then runs onShutdown. Safe to call twice. */
export function createShutdown(
  server: ServerType,
  onShutdown?: () => Promise<void>,
): () => Promise<void> {
  let closing: Promise<void> | undefined;

  const close = async () => {
    const cut = setTimeout(() => {
      if ("closeAllConnections" in server) server.closeAllConnections();
    }, SHUTDOWN_GRACE_MS);
    try {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    } finally {
      clearTimeout(cut);
      await onShutdown?.();
    }
  };

  return () => {
    closing ??= close();
    return closing;
  };
}

export function startServer(
  app: { fetch: (request: Request) => Response | Promise<Response> },
  options: { service: ServiceName; port: number; onShutdown?: () => Promise<void> },
): ServerType {
  const { service, port, onShutdown } = options;
  const server = serve({ fetch: (request) => app.fetch(request), port }, (info) => {
    console.log(JSON.stringify({ level: "info", msg: "listening", service, port: info.port }));
  });

  const shutdown = createShutdown(server, onShutdown);
  const onSignal = () => {
    shutdown().then(
      () => process.exit(0),
      (err: unknown) => {
        const name = err instanceof Error ? err.name : "unknown";
        console.error(JSON.stringify({ level: "error", msg: "shutdown failed", service, name }));
        process.exit(1);
      },
    );
  };
  process.once("SIGINT", onSignal);
  process.once("SIGTERM", onSignal);

  return server;
}
