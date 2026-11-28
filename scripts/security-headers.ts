/**
 * Post-build CSP gate (runs as `postbuild`) and header generator.
 *
 *   node scripts/security-headers.ts           check: FAILS the build if
 *     - any HTML in dist/ has an inline script other than the bootstrap,
 *       a parser-inserted <script src>, an on*= handler, a javascript: URL
 *       or a <meta> CSP;
 *     - the bootstrap in dist/ differs from src/scripts/bootstrap.inline.js;
 *     - vercel.json, netlify.toml, public/_headers or dist/_headers differ
 *       from what src/config/security.ts + the dist/ hash produce.
 *   node scripts/security-headers.ts --write   regenerate the three files
 *     (and dist/_headers) from dist/. Run after `astro build` when the
 *     bootstrap or the policy changes, then commit.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { headerRules } from '../src/config/security.ts';
import { renderHeadersFile, renderNetlify, renderVercel, scanHtml, sha256Source } from './lib/headers.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const write = process.argv.includes('--write');

function fail(messages: string[]): never {
  for (const m of messages) console.error(`[security-headers] ✗ ${m}`);
  process.exit(1);
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith('.html'))
    .map((e) => join(e.parentPath, e.name));
}

if (!existsSync(dist)) fail(['dist/ not found: run `astro build` first']);

const files = htmlFiles(dist);
if (files.length === 0) fail(['no HTML files in dist/']);

const problems: string[] = [];
const inline = new Set<string>();
for (const file of files) {
  const rel = relative(root, file).replaceAll('\\', '/');
  const result = scanHtml(readFileSync(file, 'utf8'), rel);
  problems.push(...result.problems);
  if (result.inlineScripts.length !== 1) {
    problems.push(`${rel}: expected exactly 1 inline script (the bootstrap), found ${result.inlineScripts.length}`);
  }
  result.inlineScripts.forEach((s) => inline.add(s));
}
if (inline.size > 1)
  problems.push(`${inline.size} different inline scripts across pages; only the bootstrap is allowed`);

const source = readFileSync(join(root, 'src/scripts/bootstrap.inline.js'), 'utf8').trim();
const [built] = [...inline];
if (built !== undefined && built !== source) {
  problems.push('inline script in dist/ differs from src/scripts/bootstrap.inline.js (was it minified or edited?)');
}
if (problems.length > 0 || built === undefined) fail(problems);

const hash = sha256Source(built);
const rules = headerRules(hash);
const outputs: Record<string, string> = {
  'vercel.json': renderVercel(rules),
  'netlify.toml': renderNetlify(rules),
  'public/_headers': renderHeadersFile(rules),
  'dist/_headers': renderHeadersFile(rules),
};

if (write) {
  for (const [rel, content] of Object.entries(outputs)) writeFileSync(join(root, rel), content);
  console.log(`[security-headers] wrote ${Object.keys(outputs).join(', ')} (${hash})`);
} else {
  const stale = Object.entries(outputs)
    .filter(([rel, content]) => {
      const path = join(root, rel);
      if (!existsSync(path)) return true;
      const current = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
      if (current === content) return false;
      // Vercel may rewrite vercel.json during its build (extra keys, formatting).
      // What matters for security is the `headers` list (CSP hash included): compare that.
      if (rel === 'vercel.json') {
        try {
          const a = (JSON.parse(current) as { headers?: unknown }).headers;
          const b = (JSON.parse(content) as { headers?: unknown }).headers;
          return JSON.stringify(a) !== JSON.stringify(b);
        } catch {
          return true;
        }
      }
      return true;
    })
    .map(([rel]) => rel);
  if (stale.length > 0) {
    fail([`out of date: ${stale.join(', ')} — run \`npm run headers:write\` and commit the result`]);
  }
  console.log(`[security-headers] ✓ ${files.length} pages, 1 inline script (${hash}), headers in sync`);
}
