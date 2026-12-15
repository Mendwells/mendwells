import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The repo already has CLAUDE.md, so stop `next dev` from generating apps/web/AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // TODO(KumPong): proxy /api/* to API_URL via rewrites() - see docs/02-architecture.md
};

export default nextConfig;
