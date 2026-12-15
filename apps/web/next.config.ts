import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The repo already has CLAUDE.md, so stop `next dev` from generating apps/web/AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Same-origin proxy to the gateway, so its cookie belongs to the web domain - see
  // docs/02-architecture.md section 8. Next.js stores the result at build time, so API_URL must be
  // set before `next build`. CI builds without it.
  async rewrites() {
    const apiUrl = process.env.API_URL ?? "http://localhost:3001";
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
