import { expect, test } from '@playwright/test';
import { contentDomains, externalLinkDomains, site } from '../../src/config/site.ts';
import { allPages, discoverProjectSlugs, ui } from './support/routes.ts';

/** allow = null: qualquer host https (links do corpo Markdown, ver docs/decisions.md). */
function assertSafeExternal(href: string, rel: string, allow: readonly string[] | null, where: string): void {
  const url = new URL(href);
  expect(url.protocol, `${where}: ${href}`).toBe('https:');
  if (allow) expect(allow, `${where}: host fora da allowlist (${url.hostname})`).toContain(url.hostname);
  const tokens = rel.split(/\s+/);
  expect(tokens, `${where}: rel de ${href}`).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
}

test.describe('página de projeto', () => {
  for (const locale of ['pt', 'en'] as const) {
    test(`botões Baixar e GitHub são https, allowlist e rel=noopener noreferrer (${locale})`, async ({ page }) => {
      const slugs = await discoverProjectSlugs(page);
      test.skip(slugs.length === 0, 'nenhum projeto publicado ainda (só _template.md)');
      for (const slug of slugs) {
        const path = locale === 'pt' ? `/projetos/${slug}/` : `/en/projects/${slug}/`;
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        for (const name of [ui[locale].download, ui[locale].repository]) {
          const link = page.getByRole('link', { name, exact: true });
          await expect(link, `${path}: "${name}"`).toHaveCount(1);
          await expect(link).toBeVisible();
          assertSafeExternal(
            (await link.getAttribute('href')) ?? '',
            (await link.getAttribute('rel')) ?? '',
            contentDomains,
            `${path} "${name}"`,
          );
          // Nenhum download hospedado no próprio site
          expect(await link.getAttribute('download')).toBeNull();
        }
      }
    });
  }
});

// Links de componentes (fora de <article>): https + allowlist + rel.
// Links do corpo do projeto (dentro de <article>): qualquer https + rel (decisions.md);
// Baixar/GitHub têm allowlist estrita no teste acima.
test('todo link externo do site é https e rel=noopener noreferrer; fora do corpo, allowlist', async ({ page }) => {
  for (const { path } of await allPages(page)) {
    await page.goto(path);
    const links = await page.locator('a[href]').evaluateAll((els) =>
      els.map((a) => ({
        href: (a as HTMLAnchorElement).href,
        raw: a.getAttribute('href') ?? '',
        rel: a.getAttribute('rel') ?? '',
        inBody: a.closest('article') !== null,
      })),
    );
    for (const l of links) {
      if (l.raw.startsWith('mailto:')) continue;
      const url = new URL(l.href);
      // origem do preview ou URL canônica de produção = link interno
      if (url.origin === new URL(page.url()).origin || url.origin === site.url) continue;
      assertSafeExternal(l.href, l.rel, l.inBody ? null : externalLinkDomains, path);
    }
    // nada de javascript: em links
    expect(
      links.filter((l) => /^\s*javascript:/i.test(l.raw)),
      path,
    ).toEqual([]);
  }
});

test.describe('filtro e busca de projetos', () => {
  test.fixme(true, 'UI ainda não existe: campo de busca e filtros em /projetos');

  for (const locale of ['pt', 'en'] as const) {
    const listPath = locale === 'pt' ? '/projetos/' : '/en/projects/';

    test(`busca filtra a lista e anuncia o total (${locale})`, async ({ page }) => {
      await page.goto(listPath);
      const items = page.getByRole('main').getByRole('listitem');
      const total = await items.count();
      test.skip(total < 2, 'precisa de pelo menos 2 projetos');

      const firstTitle = (await items.first().getByRole('heading').first().textContent())?.trim() ?? '';
      const search = page.getByRole('searchbox', { name: ui[locale].search });
      await search.fill(firstTitle);
      await expect(items.filter({ visible: true })).not.toHaveCount(0);
      await expect(items.filter({ visible: true }).first()).toContainText(firstTitle);
      await expect(page.getByRole('status')).toContainText(/\d/);

      await search.fill('zzzz-nada-encontrado-qa');
      await expect(items.filter({ visible: true })).toHaveCount(0);
      await expect(page.getByRole('status')).toBeVisible();

      await search.fill('');
      await expect(items.filter({ visible: true })).toHaveCount(total);
    });

    test(`filtro por plataforma/tag é operável por teclado e refletido na URL (${locale})`, async ({ page }) => {
      await page.goto(listPath);
      const filters = page.getByRole('group').getByRole('checkbox').or(page.getByRole('group').getByRole('radio'));
      await expect(filters.first()).toBeVisible();
      await filters.first().focus();
      await page.keyboard.press('Space');
      await expect(filters.first()).toBeChecked();
      expect(new URL(page.url()).search).not.toBe('');
      await page.reload();
      await expect(filters.first()).toBeChecked();
    });
  }
});
