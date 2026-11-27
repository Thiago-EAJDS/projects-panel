import { expect, test } from '@playwright/test';
import { donate } from '../../src/config/site.ts';
import { ui } from './support/routes.ts';

const supportPath = { pt: '/apoie/', en: '/en/support/' } as const;

for (const locale of ['pt', 'en'] as const) {
  test.describe(`/apoie (${locale})`, () => {
    test('mostra chave Pix e link PayPal; sem AdSlot na página', async ({ page }) => {
      await page.goto(supportPath[locale]);
      await expect(page.getByText(donate.pix.key, { exact: true })).toBeVisible();
      // com JS o PayPal fica na 2ª aba
      const paypalTab = page.getByRole('tab', { name: /paypal/i });
      if ((await paypalTab.count()) > 0) await paypalTab.click();
      const paypal = page.getByRole('link', { name: locale === 'pt' ? 'Doar com PayPal' : /paypal/i });
      await expect(paypal).toHaveAttribute('href', /^https:\/\/www\.paypal\.com\//);
      await expect(paypal).toHaveAttribute('rel', /noopener/);
      await expect(page.getByRole('complementary', { name: ui[locale].ad })).toHaveCount(0);
      await expect(page.locator('ins.adsbygoogle')).toHaveCount(0);
    });

    test.describe('abas Pix/PayPal (ARIA tabs)', () => {
      test.fixme(true, 'UI ainda não existe: tablist Pix/PayPal em /apoie');

      test('setas, Home/End movem foco e seleção; painel associado', async ({ page, isMobile }) => {
        test.skip(isMobile, 'navegação por teclado validada no desktop');
        await page.goto(supportPath[locale]);
        const tablist = page.getByRole('tablist');
        const tabs = tablist.getByRole('tab');
        await expect(tabs).toHaveCount(2);
        const pix = tablist.getByRole('tab', { name: /pix/i });
        const paypal = tablist.getByRole('tab', { name: /paypal/i });

        await expect(pix).toHaveAttribute('aria-selected', 'true');
        await expect(paypal).toHaveAttribute('aria-selected', 'false');
        await expect(paypal).toHaveAttribute('tabindex', '-1'); // roving tabindex

        await pix.focus();
        await page.keyboard.press('ArrowRight');
        await expect(paypal).toBeFocused();
        await expect(paypal).toHaveAttribute('aria-selected', 'true');
        const panelId = await paypal.getAttribute('aria-controls');
        expect(panelId).toBeTruthy();
        const panel = page.locator(`#${panelId}`);
        await expect(panel).toHaveAttribute('role', 'tabpanel');
        await expect(panel).toBeVisible();
        await expect(panel).toHaveAttribute('aria-labelledby', (await paypal.getAttribute('id')) ?? '');

        await page.keyboard.press('ArrowRight'); // wrap
        await expect(pix).toBeFocused();
        await page.keyboard.press('End');
        await expect(paypal).toBeFocused();
        await page.keyboard.press('Home');
        await expect(pix).toBeFocused();
        await page.keyboard.press('ArrowLeft'); // wrap reverso
        await expect(paypal).toBeFocused();

        // Tab sai da tablist para o painel ativo
        await page.keyboard.press('Tab');
        await expect(page.locator(':focus')).not.toHaveAttribute('role', 'tab');
      });

      test('sem JS o conteúdo das duas abas continua acessível', async ({ browser }) => {
        const ctx = await browser.newContext({ javaScriptEnabled: false });
        const page = await ctx.newPage();
        await page.goto(supportPath[locale]);
        await expect(page.getByText(donate.pix.key, { exact: true })).toBeVisible();
        await expect(page.getByRole('link', { name: /paypal/i })).toBeVisible();
        await ctx.close();
      });
    });

    test.describe('botões copiar', () => {
      test.fixme(true, 'UI ainda não existe: botões copiar + região role=status');

      test('copia a chave Pix e anuncia em role=status', async ({ page, context, browserName }) => {
        test.skip(browserName !== 'chromium', 'permissões de clipboard só no Chromium');
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await page.goto(supportPath[locale]);
        const buttons = page.getByRole('button', { name: ui[locale].copy });
        await expect(buttons.first()).toBeVisible();

        const status = page.getByRole('status');
        await expect(status).toHaveCount(1);
        await expect(status).toBeEmpty();

        await buttons.first().click();
        await expect(status).toHaveText(ui[locale].copied);
        const clip = await page.evaluate(() => navigator.clipboard.readText());
        expect([donate.pix.key]).toContain(clip.trim());
      });

      test('copia o Pix copia-e-cola (BR Code)', async ({ page, context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await page.goto(supportPath[locale]);
        const buttons = page.getByRole('button', { name: ui[locale].copy });
        await expect(buttons).toHaveCount(2);
        await buttons.nth(1).click();
        const clip = await page.evaluate(() => navigator.clipboard.readText());
        expect(clip).toMatch(/^000201/); // payload EMV
        expect(clip).toContain(donate.pix.key);
        await expect(page.getByRole('status')).toHaveText(ui[locale].copied);
      });

      test('botões copiar têm alvo ≥ 44×44 px', async ({ page }) => {
        await page.goto(supportPath[locale]);
        for (const b of await page.getByRole('button', { name: ui[locale].copy }).all()) {
          const box = await b.boundingBox();
          expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
          expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
        }
      });
    });
  });
}
