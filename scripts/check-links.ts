/**
 * Checa links quebrados em dist/ sem dependências (roda com `node scripts/check-links.ts`).
 *
 *   - internos: href/src/srcset de a, link, script, img, source, iframe; resolve
 *     /x -> dist/x, dist/x/index.html ou dist/x.html; valida #âncoras.
 *   - externos: só listados; com --external faz GET (timeout 10 s) e falha em >= 400.
 *     Fora do CI por padrão (rede instável / rate limit).
 *
 * Sai com código 1 se houver link quebrado.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const checkExternal = process.argv.includes('--external');

if (!existsSync(dist)) {
  console.error('[check-links] dist/ não encontrado: rode `npm run build` antes.');
  process.exit(1);
}

const htmlFiles = readdirSync(dist, { withFileTypes: true, recursive: true })
  .filter((e) => e.isFile() && e.name.endsWith('.html'))
  .map((e) => join(e.parentPath, e.name));

const ATTR_RE = /<(a|link|script|img|source|iframe)\b[^>]*?\s(href|src|srcset)\s*=\s*("([^"]*)"|'([^']*)')/gi;
const ID_RE = /\sid\s*=\s*("([^"]*)"|'([^']*)')/gi;

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const idsCache = new Map<string, Set<string>>();
function idsOf(file: string): Set<string> {
  let ids = idsCache.get(file);
  if (!ids) {
    ids = new Set([...readFileSync(file, 'utf8').matchAll(ID_RE)].map((m) => decode(m[2] ?? m[3] ?? '')));
    idsCache.set(file, ids);
  }
  return ids;
}

/** Resolve um pathname do site para um arquivo em dist/, ou null. */
function resolveFile(pathname: string): string | null {
  let p: string;
  try {
    p = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const base = resolve(dist, '.' + p);
  if (!base.startsWith(dist)) return null; // path traversal
  const candidates = [base, join(base, 'index.html'), `${base}.html`];
  for (const c of candidates) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}

const broken: string[] = [];
const external = new Map<string, Set<string>>();
let checked = 0;

for (const file of htmlFiles) {
  const rel = relative(dist, file).replaceAll('\\', '/');
  const pageUrl = new URL('/' + rel.replace(/(^|\/)index\.html$/, '$1'), 'http://site.local');
  const html = readFileSync(file, 'utf8');

  for (const m of html.matchAll(ATTR_RE)) {
    const attr = (m[2] ?? '').toLowerCase();
    const raw = decode(m[4] ?? m[5] ?? '').trim();
    const values = attr === 'srcset' ? raw.split(',').map((s) => s.trim().split(/\s+/)[0] ?? '') : [raw];

    for (const value of values) {
      if (!value || /^(mailto:|tel:|data:|javascript:|blob:)/i.test(value)) continue;
      const url = new URL(value, pageUrl);
      if (url.origin !== pageUrl.origin) {
        if (url.protocol === 'http:' || url.protocol === 'https:') {
          const key = url.href;
          if (!external.has(key)) external.set(key, new Set());
          external.get(key)?.add(rel);
        }
        continue;
      }
      checked++;
      // links sem path com #âncora apontam para a própria página
      const target = url.pathname === pageUrl.pathname && value.startsWith('#') ? file : resolveFile(url.pathname);
      if (!target) {
        broken.push(`${rel}: ${value} -> arquivo inexistente`);
        continue;
      }
      if (url.hash.length > 1 && target.endsWith('.html')) {
        const id = decodeURIComponent(url.hash.slice(1));
        if (!idsOf(target).has(id)) broken.push(`${rel}: ${value} -> âncora #${id} inexistente`);
      }
    }
  }
}

if (checkExternal) {
  for (const [href, from] of external) {
    try {
      const res = await fetch(href, {
        method: 'GET',
        redirect: 'follow',
        signal: AbortSignal.timeout(10_000),
        headers: { 'user-agent': 'link-checker' },
      });
      if (res.status >= 400) broken.push(`${[...from][0]}: ${href} -> HTTP ${res.status}`);
    } catch (err) {
      broken.push(`${[...from][0]}: ${href} -> ${(err as Error).message}`);
    }
  }
}

if (broken.length > 0) {
  for (const b of broken) console.error(`[check-links] ✗ ${b}`);
  console.error(`[check-links] ${broken.length} link(s) quebrado(s).`);
  process.exit(1);
}
console.log(
  `[check-links] ✓ ${htmlFiles.length} páginas, ${checked} links internos ok, ${external.size} externos ${
    checkExternal ? 'ok' : 'não verificados (use --external)'
  }.`,
);
