// The headers every page is sent with. next.config.ts uses them for
// `pnpm dev`; write-cloudflare-headers.mjs uses them for the built site.

const CLOUDFLARE_ANALYTICS = "https://static.cloudflareinsights.com";

/**
 * Everything Paperoo does runs in the browser, so the policy only allows this
 * site's own origin, plus the script Cloudflare adds to count page views.
 * connect-src 'self' is what keeps files from being sent anywhere else; the
 * page view script reports back through this site too. pdf.js and OCR need
 * WebAssembly ('wasm-unsafe-eval') and blob: workers; printing loads the
 * exported PDF into a blob: iframe. Development also needs eval for React's
 * error stacks.
 *
 * @param {{ isDev: boolean }} options `isDev` is true for `pnpm dev`.
 */
const contentSecurityPolicy = ({ isDev }) =>
  [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' ${isDev ? "'unsafe-eval'" : CLOUDFLARE_ANALYTICS}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self' blob: data:",
    "worker-src 'self' blob:",
    "frame-src 'self' blob:",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

/** @param {{ isDev: boolean }} options `isDev` is true for `pnpm dev`. */
export const securityHeaders = ({ isDev }) => [
  { key: "Content-Security-Policy", value: contentSecurityPolicy({ isDev }) },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];
