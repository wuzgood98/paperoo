import type { NextConfig } from "next";

import { securityHeaders } from "./scripts/security-headers.mjs";

const isDev = process.env.NODE_ENV === "development";

// The build is a folder of plain files (out/) that Cloudflare serves. Next.js
// can't set headers on those, so scripts/write-cloudflare-headers.mjs writes
// them for the built site and this covers `pnpm dev`.
const nextConfig: NextConfig = isDev
  ? {
      headers: () => [{ headers: securityHeaders({ isDev }), source: "/(.*)" }],
    }
  : { output: "export" };

export default nextConfig;
