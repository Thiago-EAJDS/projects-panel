import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternatesFor, pathFor, resolvePath, routes } from '../../src/i18n/index.ts';
import { pt } from '../../src/i18n/pt.ts';
import { en } from '../../src/i18n/en.ts';

const SITE = 'https://example.com';

test('every route has both locales, a trailing slash, and en lives under /en/', () => {
  for (const paths of Object.values(routes)) {
    assert.ok(paths.pt.endsWith('/') && !paths.pt.startsWith('/en/'));
    assert.ok(paths.en.startsWith('/en/') && paths.en.endsWith('/'));
  }
});

test('project paths and alternates', () => {
  assert.equal(pathFor({ route: 'project', slug: 'foo' }, 'pt'), '/projetos/foo/');
  assert.equal(pathFor({ route: 'project', slug: 'foo' }, 'en'), '/en/projects/foo/');
  assert.deepEqual(alternatesFor({ route: 'about' }, SITE), [
    { hreflang: 'pt-BR', href: 'https://example.com/sobre/' },
    { hreflang: 'en', href: 'https://example.com/en/about/' },
    { hreflang: 'x-default', href: 'https://example.com/sobre/' },
  ]);
});

test('resolvePath round-trips', () => {
  assert.deepEqual(resolvePath('/'), { ref: { route: 'home' }, locale: 'pt' });
  assert.deepEqual(resolvePath('/en/'), { ref: { route: 'home' }, locale: 'en' });
  assert.deepEqual(resolvePath('/en'), { ref: { route: 'home' }, locale: 'en' });
  assert.deepEqual(resolvePath('/en/projects/x-1/'), { ref: { route: 'project', slug: 'x-1' }, locale: 'en' });
  assert.deepEqual(resolvePath('/projetos/'), { ref: { route: 'projects' }, locale: 'pt' });
  assert.equal(resolvePath('/nope/'), null);
});

test('ad label follows AdSense wording', () => {
  assert.equal(pt.ad.label, 'Publicidade');
  assert.equal(en.ad.label, 'Advertisements');
});
