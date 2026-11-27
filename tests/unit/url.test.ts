import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkUrl, isAllowedUrl, safeExternalHref } from '../../src/lib/url.ts';

const allow = ['github.com'];

test('accepts https URLs on an allowlisted host', () => {
  assert.ok(isAllowedUrl('https://github.com/Thiago-EAJDS/repo', allow));
  assert.ok(isAllowedUrl('https://GitHub.com/x/y/releases/download/v1/app.zip', allow));
});

test('rejects non-https, credentials, ports, subdomains and lookalikes', () => {
  for (const bad of [
    'http://github.com/x',
    'javascript:alert(1)',
    'ftp://github.com/x',
    'https://user:pass@github.com/x',
    'https://github.com:8443/x',
    'https://evil.github.com/x',
    'https://github.com.evil.com/x',
    'https://objects.githubusercontent.com/x',
    '//github.com/x',
    'not a url',
  ]) {
    assert.equal(checkUrl(bad, allow).ok, false, bad);
  }
});

test('safeExternalHref throws outside the allowlist', () => {
  assert.equal(safeExternalHref('https://github.com/a', allow), 'https://github.com/a');
  assert.throws(() => safeExternalHref('https://example.com/', allow));
});
