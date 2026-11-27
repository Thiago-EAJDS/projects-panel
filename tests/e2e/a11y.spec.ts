import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { allPages, NOT_FOUND_PATH } from './support/routes.ts';

/** WCAG 2.2 AA. Roda em cada projeto da matriz (3 viewports × claro/escuro). */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test('axe: zero violações serious/critical em todas as páginas', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const pages = [...(await allPages(page)).map((p) => p.path), NOT_FOUND_PATH];
  const report: string[] = [];

  for (const path of pages) {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const blocking = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    for (const v of blocking) {
      report.push(
        `${path} [${v.impact}] ${v.id}: ${v.help}\n    ${v.nodes
          .slice(0, 5)
          .map((n) => n.target.join(' '))
          .join('\n    ')}`,
      );
    }
  }

  if (report.length > 0) {
    await testInfo.attach('axe-violations.txt', { body: report.join('\n'), contentType: 'text/plain' });
  }
  expect(report, report.join('\n')).toEqual([]);
});
