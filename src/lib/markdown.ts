/**
 * Renders a project body half (see md-sections.ts) to sanitised HTML.
 * Pipeline: remark (GFM) -> rehype -> rehype-sanitize (GitHub schema) ->
 * rehypeHardenContent (links, images, heading ids). No syntax highlighting
 * (Shiki emits inline styles).
 *
 * Policy (docs/decisions.md, docs/security-review.md H2/M1/M2/L1):
 * - every href/src is resolved against the site origin, so `//host`, `/\host`
 *   and friends are treated as the external URLs browsers make of them;
 * - external links: any https URL (no credentials, no port), always with
 *   rel="noopener noreferrer"; anything else fails the build;
 * - images: same-origin only; remote images (tracking pixels) fail the build.
 *   Screenshots go through frontmatter `screenshots` (astro:assets);
 * - headings get ids prefixed with "md-" so Markdown can never clobber UI ids.
 *
 * The output is safe for `set:html`.
 */
import { unified, type MarkdownRenderer } from '@astrojs/markdown-remark';
import rehypeSanitize from 'rehype-sanitize';
import { site } from '../config/site.ts';
import { EXTERNAL_REL, checkUrl } from './url.ts';

interface HastNode {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

export const HEADING_ID_PREFIX = 'md-';
const HEADING = /^h[1-6]$/;

function textOf(node: HastNode): string {
  if (node.type === 'text') return node.value ?? '';
  return (node.children ?? []).map(textOf).join('');
}

function slugify(text: string): string {
  return (
    text
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

/** Factory so tests can use another origin. */
export function rehypeHardenContent(siteUrl: string = site.url) {
  const origin = new URL(siteUrl).origin;
  return () => (tree: HastNode, file: { path?: string }) => {
    const where = file.path ? ` (${file.path})` : '';
    const used = new Set<string>();

    const walk = (node: HastNode): void => {
      if (node.type === 'element' && node.properties) {
        const props = node.properties;

        if (node.tagName === 'a' && typeof props['href'] === 'string') {
          const href = props['href'];
          if (!href.startsWith('mailto:') && !href.startsWith('#')) {
            let url: URL;
            try {
              url = new URL(href, origin);
            } catch {
              throw new Error(`Invalid link in Markdown${where}: "${href}"`);
            }
            if (url.origin !== origin) {
              const result = checkUrl(url.href, [url.hostname]);
              if (!result.ok) throw new Error(`Unsafe link in Markdown${where}: ${result.reason}`);
              props['href'] = result.url.href;
              props['rel'] = EXTERNAL_REL.split(' ');
              props['target'] = '_blank';
            }
          }
        }

        if (node.tagName === 'img' && typeof props['src'] === 'string') {
          const src = props['src'];
          const url = URL.canParse(src, origin) ? new URL(src, origin) : null;
          if (!url || url.origin !== origin) {
            throw new Error(
              `Remote image in Markdown${where}: "${src}". Use frontmatter "screenshots" (local files) instead.`,
            );
          }
        }

        if (node.tagName && HEADING.test(node.tagName)) {
          const base = `${HEADING_ID_PREFIX}${slugify(textOf(node))}`;
          let id = base;
          for (let n = 1; used.has(id); n++) id = `${base}-${n}`;
          used.add(id);
          props['id'] = id;
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

export const markdownProcessor = unified({
  rehypePlugins: [rehypeSanitize, rehypeHardenContent()],
});

let renderer: Promise<MarkdownRenderer> | undefined;

export async function renderMarkdown(source: string): Promise<string> {
  renderer ??= markdownProcessor.createRenderer({ syntaxHighlight: false });
  const { code } = await (await renderer).render(source);
  return code;
}
