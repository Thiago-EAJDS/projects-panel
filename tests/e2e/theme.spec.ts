import { expect, test, type Page } from '@playwright/test';
import { ui } from './support/routes.ts';

/**
 * Registra o data-theme do <html> no instante em que o <body> é inserido,
 * antes da primeira pintura do conteúdo. Se o bootstrap inline aplicar o tema
 * tarde (FOUC), o valor registrado será diferente do esperado.
 */
async function recordThemeAtBodyInsert(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __themeAtBody?: string | null };
    const obs = new MutationObserver(() => {
      if (document.body && w.__themeAtBody === undefined) {
        w.__themeAtBody = document.documentElement.getAttribute('data-theme');
        obs.disconnect();
      }
    });
    obs.observe(document, { childList: true, subtree: true });
  });
}

const themeAtBody = (page: Page) =>
  page.evaluate(() => (window as unknown as { __themeAtBody?: string | null }).__themeAtBody ?? null);

for (const stored of ['dark', 'light'] as const) {
  test(`tema salvo "${stored}" é aplicado antes do <body> (sem flash)`, async ({ page }) => {
    await page.addInitScript((t) => {
      try {
        localStorage.setItem('theme', t);
      } catch {
        /* storage indisponível */
      }
    }, stored);
    await recordThemeAtBodyInsert(page);
    await page.goto('/');
    expect(await themeAtBody(page)).toBe(stored);
    await expect(page.locator('html')).toHaveAttribute('data-theme', stored);
  });
}

test('valor inválido em localStorage é ignorado (segue o sistema)', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', '"><script>'));
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.+/);
});

test('sem preferência salva, o fundo acompanha prefers-color-scheme', async ({ page }, testInfo) => {
  test.fixme(true, 'tokens de cor/tema ainda não implementados (Loom)');
  await page.goto('/');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const [r = 0, g = 0, b = 0] = (bg.match(/\d+/g) ?? []).map(Number);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const scheme = testInfo.project.use.colorScheme;
  if (scheme === 'dark') expect(luminance).toBeLessThan(0.5);
  else expect(luminance).toBeGreaterThan(0.5);
});

test.describe('botão de tema', () => {
  test.fixme(true, 'UI ainda não existe: botão de alternar tema');

  for (const locale of ['pt', 'en'] as const) {
    test(`alterna, anuncia estado e persiste após recarregar (${locale})`, async ({ page }) => {
      await page.goto(locale === 'pt' ? '/' : '/en/');
      const toggle = page.getByRole('button', { name: ui[locale].theme });
      await expect(toggle).toBeVisible();
      const before = await page.locator('html').getAttribute('data-theme');
      const pressedBefore = await toggle.getAttribute('aria-pressed');

      await toggle.click();
      const after = await page.locator('html').getAttribute('data-theme');
      expect(after).toMatch(/^(light|dark)$/);
      expect(after).not.toBe(before);
      if (pressedBefore !== null) await expect(toggle).not.toHaveAttribute('aria-pressed', pressedBefore);
      expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(after);

      await recordThemeAtBodyInsert(page);
      await page.reload();
      expect(await themeAtBody(page)).toBe(after);

      // persiste também ao navegar para o outro idioma
      await page.getByRole('link', { name: ui[locale].switchTo }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', after ?? '');
    });
  }
});
