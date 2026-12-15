// The app without a port, so tests can call app.request(). index.ts opens the port.
import { createApp } from "@mendwell/service-kit";

// No internalJwtSecret: the gateway issues internal JWTs, it does not receive them.
// Request ids from outside are replaced because callers here are not trusted.
export const app = createApp({ service: "gateway", trustIncomingRequestId: false });
