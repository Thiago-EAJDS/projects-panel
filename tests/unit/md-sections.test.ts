import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitLocalizedBody } from '../../src/lib/md-sections.ts';

test('splits pt and en sections in any order', () => {
  const r = splitLocalizedBody('\n## en\n\nHello\n\n## pt\n\nOlá\n\n### Sub\ntexto');
  assert.equal(r.en, 'Hello');
  assert.equal(r.pt, 'Olá\n\n### Sub\ntexto');
});

test('ignores headings inside fenced code', () => {
  const r = splitLocalizedBody('## pt\n```md\n## en\n```\n## en\nHi');
  assert.equal(r.pt, '```md\n## en\n```');
  assert.equal(r.en, 'Hi');
});

test('handles CRLF and case-insensitive headings', () => {
  const r = splitLocalizedBody('## PT\r\nUm\r\n## En\r\nOne\r\n');
  assert.deepEqual(r, { pt: 'Um', en: 'One' });
});

test('fails on missing, empty, duplicate sections or stray preamble', () => {
  assert.throws(() => splitLocalizedBody('## pt\nUm'), /"## en"/);
  assert.throws(() => splitLocalizedBody('## pt\n\n## en\nOne'), /"## pt"/);
  assert.throws(() => splitLocalizedBody('## pt\na\n## pt\nb\n## en\nc'), /duplicate/);
  assert.throws(() => splitLocalizedBody('intro\n## pt\na\n## en\nb'), /before the first/);
});
