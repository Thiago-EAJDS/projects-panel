/**
 * External URL validation. Used by the content schema (build fails on a bad
 * URL) and by components before rendering any external href.
 * Pure module: runs under `node --test`.
 */
import { contentDomains, externalLinkDomains } from '../config/site.ts';

export type UrlCheck = { ok: true; url: URL } | { ok: false; reason: string };

/** https only, no credentials, no explicit port, hostname exactly in `allowlist`. */
export function checkUrl(raw: string, allowlist: readonly string[]): UrlCheck {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false, reason: `not a valid absolute URL: "${raw}"` };
  }
  if (url.protocol !== 'https:') {
    return { ok: false, reason: `must use https:// (got "${url.protocol}")` };
  }
  if (url.username || url.password) {
    return { ok: false, reason: 'must not contain credentials' };
  }
  if (url.port) {
    return { ok: false, reason: 'must not set an explicit port' };
  }
  const host = url.hostname.toLowerCase();
  if (!allowlist.includes(host)) {
    return {
      ok: false,
      reason: `domain "${host}" is not in the allowlist (${allowlist.join(', ')}) — see src/config/site.ts`,
    };
  }
  return { ok: true, url };
}

export function isAllowedUrl(raw: string, allowlist: readonly string[] = contentDomains): boolean {
  return checkUrl(raw, allowlist).ok;
}

/** Returns the normalised href or throws (fails the build). For components. */
export function safeExternalHref(raw: string, allowlist: readonly string[] = externalLinkDomains): string {
  const result = checkUrl(raw, allowlist);
  if (!result.ok) {
    throw new Error(`Blocked external link "${raw}": ${result.reason}`);
  }
  return result.url.href;
}

/** `rel` value every external link must carry. */
export const EXTERNAL_REL = 'noopener noreferrer';
