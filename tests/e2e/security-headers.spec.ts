/**
 * Teste estático (sem navegador): os três arquivos de headers devem declarar
 * exatamente os mesmos headers por caminho, e o conjunto mínimo de segurança
 * precisa estar presente. Roda só no projeto "static" do playwright.config.ts.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

type HeaderMap = Map<string, Map<string, string>>;

const root = join(import.meta.dirname, '..', '..');
const read = (rel: string) => readFileSync(join(root, rel), 'utf8').replace(/\r\n/g, '\n');

/** Normaliza padrões para o formato do _headers: "/(.*)" -> "/*". */
const normPath = (p: string) => p.replace(/\(\.\*\)$/, '*');

function add(map: HeaderMap, path: string, key: string, value: string): void {
  const k = key.trim().toLowerCase();
  const rules = map.get(path) ?? new Map<string, string>();
  expect(rules.has(k), `header duplicado ${key} em ${path}`).toBe(false);
  rules.set(k, value.trim());
  map.set(path, rules);
}

function parseVercel(text: string): HeaderMap {
  const json = JSON.parse(text) as { headers?: { source: string; headers: { key: string; value: string }[] }[] };
  const map: HeaderMap = new Map();
  for (const block of json.headers ?? []) {
    for (const h of block.headers) add(map, normPath(block.source), h.key, h.value);
  }
  return map;
}

/** Parser mínimo para os blocos [[headers]] do netlify.toml (strings TOML básicas). */
function parseNetlify(text: string): HeaderMap {
  const map: HeaderMap = new Map();
  let path: string | null = null;
  let inValues = false;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) continue;
    if (line === '[[headers]]') {
      path = null;
      inValues = false;
      continue;
    }
    if (line === '[headers.values]') {
      inValues = true;
      continue;
    }
    if (line.startsWith('[')) {
      path = null;
      inValues = false;
      continue;
    }
    const kv = /^("?)([A-Za-z0-9-]+)\1\s*=\s*"((?:[^"\\]|\\.)*)"$/.exec(line);
    if (!kv) continue;
    const [, , key = '', value = ''] = kv;
    if (!inValues && key === 'for') path = value;
    else if (inValues && path) add(map, path, key, value.replace(/\\"/g, '"').replace(/\\\\/g, '\\'));
  }
  return map;
}

function parseHeadersFile(text: string): HeaderMap {
  const map: HeaderMap = new Map();
  let path: string | null = null;
  for (const raw of text.split('\n')) {
    if (raw.trim() === '' || raw.trim().startsWith('#')) continue;
    if (!/^\s/.test(raw)) {
      path = raw.trim();
      continue;
    }
    const idx = raw.indexOf(':');
    if (path && idx > 0) add(map, path, raw.slice(0, idx), raw.slice(idx + 1));
  }
  return map;
}

const toObject = (m: HeaderMap) =>
  Object.fromEntries(
    [...m].sort(([a], [b]) => a.localeCompare(b)).map(([p, h]) => [p, Object.fromEntries([...h].sort())]),
  );

const sources: Record<string, HeaderMap> = {
  'vercel.json': parseVercel(read('vercel.json')),
  'netlify.toml': parseNetlify(read('netlify.toml')),
  'public/_headers': parseHeadersFile(read('public/_headers')),
};
if (existsSync(join(root, 'dist/_headers'))) sources['dist/_headers'] = parseHeadersFile(read('dist/_headers'));

test('vercel.json, netlify.toml e public/_headers declaram os mesmos headers', () => {
  const [baseName, base] = Object.entries(sources)[0] ?? ['', new Map()];
  expect(base.size, `${baseName} vazio`).toBeGreaterThan(0);
  for (const [name, map] of Object.entries(sources)) {
    expect(toObject(map), `${name} difere de ${baseName}`).toEqual(toObject(base));
  }
});

for (const [name, map] of Object.entries(sources)) {
  test(`headers de segurança obrigatórios em /* (${name})`, () => {
    const h = map.get('/*');
    expect(h, `${name}: bloco "/*" ausente`).toBeDefined();
    const get = (k: string) => h?.get(k) ?? '';

    const csp = get('content-security-policy') || get('content-security-policy-report-only');
    expect(csp, 'CSP ausente').not.toBe('');
    const directives = new Map(
      csp
        .split(';')
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => {
          const [k = '', ...v] = d.split(/\s+/);
          return [k.toLowerCase(), v] as const;
        }),
    );
    const scriptSrc = directives.get('script-src') ?? directives.get('default-src') ?? [];
    expect(scriptSrc, 'script-src não pode ter unsafe-inline').not.toContain("'unsafe-inline'");
    expect(scriptSrc, 'script-src não pode ter unsafe-eval').not.toContain("'unsafe-eval'");
    expect(
      scriptSrc.some((s) => s.startsWith("'sha256-")),
      'bootstrap liberado por hash',
    ).toBe(true);
    expect(directives.get('object-src')).toEqual(["'none'"]);
    expect(directives.get('base-uri')).toEqual(["'none'"]);
    expect(directives.get('frame-ancestors')).toEqual(["'none'"]);
    expect(directives.has('default-src')).toBe(true);

    expect(get('strict-transport-security')).toMatch(/max-age=(\d{8,})/);
    expect(Number(/max-age=(\d+)/.exec(get('strict-transport-security'))?.[1])).toBeGreaterThanOrEqual(31536000);
    expect(get('x-content-type-options')).toBe('nosniff');
    expect(get('referrer-policy')).toMatch(/^(strict-origin-when-cross-origin|strict-origin|no-referrer|same-origin)$/);
    expect(get('x-frame-options')).toBe('DENY');
    expect(get('permissions-policy')).toMatch(/camera=\(\)/);
    expect(get('permissions-policy')).toMatch(/geolocation=\(\)/);
    expect(get('permissions-policy')).toMatch(/microphone=\(\)/);
    expect(get('cross-origin-opener-policy')).not.toBe('');
  });
}

test('CSP é aplicada (não apenas Report-Only)', () => {
  test.fixme(
    true,
    'CSP ainda em Report-Only por decisão de rollout; remover fixme quando o security-auditor liberar o enforce',
  );
  for (const [name, map] of Object.entries(sources)) {
    expect(map.get('/*')?.get('content-security-policy'), name).toBeTruthy();
  }
});
