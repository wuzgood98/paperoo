// Runs after `next build`. Cloudflare reads response headers from a _headers
// file next to the built site, so write one into out/.

import { writeFile } from "node:fs/promises";
import path from "node:path";

import { securityHeaders } from "./security-headers.mjs";

const IMMUTABLE = "public, max-age=31536000, immutable";

/** @type {[string, [string, string][]][]} */
const rules = [
  [
    "/*",
    securityHeaders({ isDev: false }).map(({ key, value }) => [key, value]),
  ],
  ...["/_next/static/*", "/pdfjs/*", "/fonts/*", "/ocr/*"].map((source) => [
    source,
    [["Cache-Control", IMMUTABLE]],
  ]),
  // Next.js writes these images without a file extension, so Cloudflare can't
  // tell what they are on its own.
  ...["/icon1", "/opengraph-image", "/twitter-image"].map((source) => [
    source,
    [["Content-Type", "image/png"]],
  ]),
];

const contents = rules
  .map(([source, headers]) =>
    [source, ...headers.map(([key, value]) => `  ${key}: ${value}`)].join("\n")
  )
  .join("\n\n");

await writeFile(
  path.join(import.meta.dirname, "../out/_headers"),
  `${contents}\n`
);
