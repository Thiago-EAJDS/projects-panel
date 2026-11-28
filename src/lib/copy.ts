/**
 * Institutional copy (src/copy/*.md, "## pt" / "## en" halves) rendered with
 * the project Markdown pipeline (rehype-sanitize + link hardening). Trusted,
 * repo-owned input; the output is safe for `set:html`. HTML comments (the
 * [PREENCHER]/[VERIFICAR] markers) are removed by the sanitiser.
 */
import about from '../copy/about.md?raw';
import contact from '../copy/contact.md?raw';
import legal from '../copy/legal.md?raw';
import privacy from '../copy/privacy.md?raw';
import type { Locale } from '../i18n/locales.ts';
import { renderMarkdown } from './markdown.ts';
import { splitLocalizedBody } from './md-sections.ts';

const sources = { about, contact, legal, privacy } as const;
export type CopyKey = keyof typeof sources;

export async function renderCopy(key: CopyKey, locale: Locale): Promise<string> {
  const halves = splitLocalizedBody(sources[key], `src/copy/${key}.md`);
  return renderMarkdown(halves[locale]);
}
