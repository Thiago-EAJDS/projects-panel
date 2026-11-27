import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { discoverProjectSlugs, NOT_FOUND_PATH, routePairs } from './support/routes.ts';

/** WCAG 2.2 AA. Roda em cada projeto da matriz (3 viewports × claro/escuro). */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function checkAxe(page: Page, path: string, testInfo: TestInfo): Promise<void> {
  await page.goto(path);
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const report = violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map(
      (v) =>
        `${path} [${v.impact}] ${v.id}: ${v.help}\n    ${v.nodes
          .slice(0, 5)
          .map((n) => n.target.join(' '))
          .join('\n    ')}`,
    );
  if (report.length > 0) {
    await testInfo.attach(`axe-${path.replace(/\W+/g, '_')}.txt`, {
      body: report.join('\n'),
      contentType: 'text/plain',
    });
  }
  expect(report, report.join('\n')).toEqual([]);
}

// Um teste por página: falha localizada e sem estourar timeout no mobile.
const staticPaths = [...routePairs.flatMap((p) => [p.pt, p.en]), NOT_FOUND_PATH];
for (const path of staticPaths) {
  test(`axe: sem violações serious/critical em ${path}`, async ({ page }, testInfo) => {
    await checkAxe(page, path, testInfo);
  });
}

test('axe: sem violações serious/critical nas páginas de projeto', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  const slugs = await discoverProjectSlugs(page);
  test.skip(slugs.length === 0, 'nenhum projeto publicado (rode npm run build:fixtures)');
  for (const slug of slugs) {
    await checkAxe(page, `/projetos/${slug}/`, testInfo);
    await checkAxe(page, `/en/projects/${slug}/`, testInfo);
  }
});
