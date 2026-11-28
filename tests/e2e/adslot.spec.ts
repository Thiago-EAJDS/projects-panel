import { expect, test } from '@playwright/test';
import { allPages, NOT_FOUND_PATH, routePairs, ui } from './support/routes.ts';

/**
 * Regras do <AdSlot>: rotulado ("Publicidade"/"Advertisements"), altura
 * reservada (sem CLS), nunca em privacidade/legal/apoie/404 e nunca ao lado
 * de Baixar/GitHub/Pix/PayPal.
 *
 * Num build sem PUBLIC_ADS_ENABLED=true o AdSlot não renderiza nada; os testes
 * gerais abaixo valem para qualquer slot que exista. Para cobrir slots reais,
 * rode com um build de ads ligado e E2E_EXPECT_ADS=1.
 */
const expectAds = process.env['E2E_EXPECT_ADS'] === '1';

const CTA_NAMES = /^(baixar|download|código no github|source on github|doar com paypal|pix)$/i;

test('slots existentes são rotulados, reservam altura e ficam longe dos CTAs', async ({ page }) => {
  test.setTimeout(120_000);
  let found = 0;
  for (const { path, locale } of await allPages(page)) {
    await page.goto(path);
    const slots = page.getByRole('complementary', { name: ui[locale].ad, exact: true });
    const count = await slots.count();
    found += count;
    for (const slot of await slots.all()) {
      // rótulo visível
      await expect(slot.getByText(ui[locale].ad, { exact: true })).toBeVisible();
      // altura reservada antes de qualquer anúncio carregar
      // min-height pode estar no <aside> ou na caixa interna (.ad-box): vale o maior
      const minHeight = await slot.evaluate((el) =>
        Math.max(...[el, ...el.querySelectorAll('*')].map((n) => parseFloat(getComputedStyle(n).minHeight) || 0)),
      );
      expect(minHeight, `${path}: min-height do slot`).toBeGreaterThanOrEqual(50);
      // não compartilha container com CTA
      const ctaInParent = await slot.evaluate((el, src) => {
        const re = new RegExp(src, 'i');
        const parent = el.parentElement;
        if (!parent) return false;
        return [...parent.querySelectorAll('a,button')].some(
          (a) => !el.contains(a) && re.test((a.textContent ?? '').trim()),
        );
      }, CTA_NAMES.source);
      expect(ctaInParent, `${path}: AdSlot ao lado de um CTA`).toBe(false);
    }
  }
  if (expectAds) expect(found, 'esperava pelo menos um AdSlot no build com anúncios').toBeGreaterThan(0);
});

test('páginas proibidas não têm AdSlot', async ({ page }) => {
  const forbidden = routePairs.filter((r) => r.noAds).flatMap((r) => [r.pt, r.en]);
  for (const path of [...forbidden, NOT_FOUND_PATH]) {
    await page.goto(path);
    await expect(page.locator('.adsbygoogle, [data-ad-slot-name]'), path).toHaveCount(0);
    await expect(page.getByRole('complementary', { name: /^(publicidade|advertisements)$/i }), path).toHaveCount(0);
  }
});

test('rótulo do anúncio em inglês é "Advertisements" (não "Ads"/"Publicidade")', async ({ page }) => {
  test.skip(!expectAds, 'requer build com anúncios ligados (E2E_EXPECT_ADS=1)');
  await page.goto('/en/');
  await expect(page.getByRole('complementary', { name: 'Advertisements', exact: true }).first()).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Publicidade' })).toHaveCount(0);
});

test.describe('placeholders de AdSlot', () => {
  test('placeholder ocupa a altura reservada e não causa CLS', async ({ page }) => {
    await page.goto('/');
    const cls = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
              if (!e.hadRecentInput) total += e.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
          setTimeout(() => resolve(total), 1500);
        }),
    );
    expect(cls).toBeLessThan(0.1);
  });
});
