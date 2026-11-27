/**
 * Single source of truth for HTTP security headers. vercel.json, netlify.toml
 * and public/_headers are GENERATED from this file by
 * `npm run headers:write` and verified on every `npm run build`.
 * Values: docs/security-research.md (Sentinel) §3.3 and §4.
 */

/**
 * true  = Content-Security-Policy (enforcing). Required for production (security-review H1).
 * false = Content-Security-Policy-Report-Only. Test AdSense in a preview deploy with ads
 *         on before relying on it in production. After a change: `npm run headers:write`.
 */
export const CSP_ENFORCE = true;

/** Reporting endpoint (e.g. report-uri.com). null = no report-to / Reporting-Endpoints. */
export const CSP_REPORT_ENDPOINT: string | null = null;

/** Placeholder replaced by the bootstrap hash computed from dist/. */
export const BOOTSTRAP_HASH_TOKEN = '{{BOOTSTRAP_HASH}}';

export function cspDirectives(bootstrapHash: string): string[] {
  const directives = [
    "default-src 'self'",
    `script-src '${bootstrapHash}' 'strict-dynamic' https:`,
    // AdSense / Google CMP inject inline styles. Never 'unsafe-inline' in script-src.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "connect-src 'self' https:",
    'frame-src https:',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "manifest-src 'self'",
    "worker-src 'self'",
  ];
  // Ignored (with a console warning) in Report-Only mode.
  if (CSP_ENFORCE) directives.push('upgrade-insecure-requests');
  if (CSP_REPORT_ENDPOINT) directives.push('report-to csp');
  return directives;
}

export interface HeaderRule {
  /** Path pattern in Netlify/_headers syntax ("/*", "/fonts/*"). Converted for Vercel. */
  path: string;
  headers: Record<string, string>;
}

export function headerRules(bootstrapHash: string): HeaderRule[] {
  const global: Record<string, string> = {
    [CSP_ENFORCE ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only']:
      cspDirectives(bootstrapHash).join('; '),
    // No `preload` until the site has its own apex domain (D4).
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Permissions-Policy':
      'accelerometer=(), ambient-light-sensor=(), bluetooth=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), hid=(), idle-detection=(), magnetometer=(), microphone=(), midi=(), payment=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()',
    'X-XSS-Protection': '0',
  };
  if (CSP_REPORT_ENDPOINT) global['Reporting-Endpoints'] = `csp="${CSP_REPORT_ENDPOINT}"`;

  const immutable = { 'Cache-Control': 'public, max-age=31536000, immutable' };
  return [
    { path: '/*', headers: global },
    { path: '/fonts/*', headers: immutable },
    { path: '/_astro/*', headers: immutable },
    { path: '/ads.txt', headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  ];
}
