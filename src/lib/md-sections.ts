/**
 * Splits a project body into its `## pt` and `## en` halves (owner decision:
 * one .md per project, both languages inside). Pure: runs under `node --test`.
 * Rendering + sanitisation lives in lib/markdown.ts.
 */
import type { Locale } from '../i18n/locales.ts';

const HEADING = /^##[ \t]+(pt|en)[ \t]*#*[ \t]*$/i;
const FENCE = /^[ \t]{0,3}(`{3,}|~{3,})/;

export type LocalizedBodies = Record<Locale, string>;

export function splitLocalizedBody(body: string, source = 'project'): LocalizedBodies {
  const found: Partial<Record<Locale, string[]>> = {};
  let current: Locale | null = null;
  let fence: string | null = null;
  const preamble: string[] = [];

  for (const line of body.replace(/\r\n?/g, '\n').split('\n')) {
    const fenceMatch = FENCE.exec(line);
    if (fenceMatch?.[1]) {
      const marker = fenceMatch[1];
      if (fence === null) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = null;
    }
    const heading = fence === null ? HEADING.exec(line) : null;
    if (heading?.[1]) {
      const locale = heading[1].toLowerCase() as Locale;
      if (found[locale]) throw new Error(`${source}: duplicate "## ${locale}" section`);
      found[locale] = [];
      current = locale;
      continue;
    }
    if (current) found[current]?.push(line);
    else preamble.push(line);
  }

  if (preamble.some((l) => l.trim() !== '')) {
    throw new Error(`${source}: text before the first "## pt" / "## en" heading`);
  }
  const pt = found.pt?.join('\n').trim();
  const en = found.en?.join('\n').trim();
  if (!pt) throw new Error(`${source}: missing or empty "## pt" section`);
  if (!en) throw new Error(`${source}: missing or empty "## en" section`);
  return { pt, en };
}
