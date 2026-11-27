import { expect, test, type Page } from '@playwright/test';
import {
  discoverProjectSlugs,
  htmlLang,
  normalizePath,
  routePairs,
  ui,
  type Locale,
  type RoutePair,
} from './support/routes.ts';

const other = (l: Locale): Locale => (l === 'pt' ? 'en' : 'pt');

async function checkPair(page: Page, pair: RoutePair): Promise<void> {
  for (const locale of ['pt', 'en'] as const) {
    const path = pair[locale];
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', htmlLang[locale]);

    // canonical: um só, absoluto, https, aponta para o próprio caminho
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveCount(1);
    const canonicalUrl = new URL((await canonical.getAttribute('href')) ?? '');
    expect(canonicalUrl.protocol).toBe('https:');
    expect(normalizePath(canonicalUrl.pathname)).toBe(normalizePath(path));

    // hreflang: pt-BR, en e x-default (= pt), recíprocos e com a mesma origem do canonical
    const alternates = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((els) => els.map((e) => [e.getAttribute('hreflang') ?? '', e.getAttribute('href') ?? ''] as const));
    const map = new Map(alternates);
    expect([...map.keys()].sort()).toEqual(['en', 'pt-BR', 'x-default']);
    for (const [lang, expected] of [
      ['pt-BR', pair.pt],
      ['en', pair.en],
      ['x-default', pair.pt],
    ] as const) {
      const url = new URL(map.get(lang) ?? '');
      expect(url.origin, `${path} hreflang=${lang}`).toBe(canonicalUrl.origin);
      expect(normalizePath(url.pathname), `${path} hreflang=${lang}`).toBe(normalizePath(expected));
    }

    // og:locale coerente
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      'content',
      locale === 'pt' ? 'pt_BR' : 'en_US',
    );

    // seletor de idioma leva ao espelho
    const switcher = page.getByRole('link', { name: ui[locale].switchTo, exact: true });
    await expect(switcher).toHaveAttribute('hreflang', htmlLang[other(locale)]);
    await switcher.click();
    await expect(page).toHaveURL((u) => normalizePath(u.pathname) === normalizePath(pair[other(locale)]));
    await expect(page.locator('html')).toHaveAttribute('lang', htmlLang[other(locale)]);
  }
}

for (const pair of routePairs) {
  test(`idioma, canonical e hreflang: ${pair.pt} ↔ ${pair.en}`, async ({ page }) => {
    await checkPair(page, pair);
  });
}

test('idioma, canonical e hreflang: páginas de projeto', async ({ page }) => {
  const slugs = await discoverProjectSlugs(page);
  test.skip(slugs.length === 0, 'nenhum projeto publicado ainda');
  for (const slug of slugs) {
    await checkPair(page, { key: `project:${slug}`, pt: `/projetos/${slug}`, en: `/en/projects/${slug}` });
  }
});

test('404 não tem canonical nem hreflang e é noindex', async ({ page }) => {
  await page.goto('/pagina-inexistente-qa');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
