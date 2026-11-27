import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown } from '../../src/lib/markdown.ts';

test('strips raw HTML, handlers and javascript: URLs', async () => {
  const html = await renderMarkdown(
    '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[a](javascript:alert(1))\n\n<iframe src="https://x"></iframe>',
  );
  assert.doesNotMatch(html, /<script|onerror|javascript:|<iframe/i);
});

test('H2: protocol-relative links are treated as external (validated + rel)', async () => {
  const html = await renderMarkdown('[b](//evil.example/x)');
  assert.match(html, /href="https:\/\/evil\.example\/x" rel="noopener noreferrer"/);
});

test('M1: any https link gets rel; insecure or credentialed links fail the build', async () => {
  assert.match(await renderMarkdown('[d](https://example.com/)'), /rel="noopener noreferrer"/);
  await assert.rejects(renderMarkdown('[h](http://example.com/)'), /Unsafe link/);
  await assert.rejects(renderMarkdown('[u](https://user:pw@example.com/)'), /Unsafe link/);
});

test('same-origin and anchor links stay relative without rel', async () => {
  const html = await renderMarkdown('[p](/projetos/) [a](#x) [m](mailto:a@b.c)');
  assert.match(html, /href="\/projetos\/"(?! rel)/);
  assert.doesNotMatch(html, /rel=/);
});

test('M2: remote images fail the build, local ones pass', async () => {
  await assert.rejects(renderMarkdown('![i](https://tracker.example/p.gif)'), /Remote image/);
  await assert.rejects(renderMarkdown('![i](//tracker.example/p.gif)'), /Remote image/);
  assert.match(await renderMarkdown('![i](/img/local.png)'), /<img src="\/img\/local\.png"/);
});

test('L1: heading ids are prefixed and unique', async () => {
  const html = await renderMarkdown('## theme\n\n## Main\n\n## Main');
  assert.match(html, /<h2 id="md-theme">/);
  assert.match(html, /<h2 id="md-main">/);
  assert.match(html, /<h2 id="md-main-1">/);
});
