import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHeadersFile, renderNetlify, renderVercel, scanHtml, sha256Source } from '../../scripts/lib/headers.ts';
import { headerRules } from '../../src/config/security.ts';

test('sha256Source matches the CSP hash format', () => {
  // echo -n "alert(1)" | openssl dgst -sha256 -binary | base64
  assert.equal(sha256Source('alert(1)'), 'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI=');
});

test('scanHtml collects inline scripts and skips JSON-LD', () => {
  const r = scanHtml('<script>a()</script><script type="application/ld+json">{}</script>', 'x');
  assert.deepEqual(r.inlineScripts, ['a()']);
  assert.deepEqual(r.problems, []);
});

test('scanHtml flags handlers, javascript: URLs, script src and meta CSP', () => {
  const r = scanHtml(
    '<img src=x onerror="a()"><a href="javascript:alert(1)">x</a><script src="/x.js"></script>' +
      '<meta http-equiv="Content-Security-Policy" content="x">',
    'x',
  );
  assert.equal(r.problems.length, 4);
});

test('scanHtml ignores text that merely looks like a handler', () => {
  const r = scanHtml('<p>Turn onboarding=true in config</p><a href="/onclick">x</a>', 'x');
  assert.deepEqual(r.problems, []);
});

test('the three header files carry the same CSP', () => {
  const rules = headerRules('sha256-TEST');
  const csp = Object.values(rules[0]?.headers ?? {})[0] ?? '';
  assert.match(csp, /script-src 'sha256-TEST' 'strict-dynamic' https:/);
  assert.doesNotMatch(csp, /unsafe-eval/);
  for (const out of [renderVercel(rules), renderNetlify(rules), renderHeadersFile(rules)]) {
    assert.ok(out.includes(csp.replaceAll('"', '\\"')) || out.includes(csp));
  }
});
