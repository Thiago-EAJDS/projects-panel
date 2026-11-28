import { expect, test, type Page, type Request } from '@playwright/test';
import { allPages, ui } from './support/routes.ts';

/** Qualquer domínio do Google Ads/AdSense. pagead2.googlesyndication.com é o principal. */
const AD_HOSTS =
  /(^|\.)(googlesyndication\.com|doubleclick\.net|googleadservices\.com|adtrafficquality\.google|google-analytics\.com|googletagmanager\.com|googletagservices\.com)$/;

function trackAdRequests(page: Page): Request[] {
  const hits: Request[] = [];
  page.on('request', (req) => {
    try {
      if (AD_HOSTS.test(new URL(req.url()).hostname)) hits.push(req);
    } catch {
      /* data:, blob: etc. */
    }
  });
  return hits;
}

/**
 * Semeia uma escolha no formato real de src/scripts/modules/consent.js:
 * ads-consent 'on'|'off' + consent.v1 {v:1, ads, ts, policy:'v2'}. Só na 1ª
 * navegação da aba (sessionStorage), para não desfazer escolhas feitas no teste
 * (ex.: Recusar após "on" recarrega a página).
 */
async function seedConsent(page: Page, ads: boolean, overrides: { ts?: number; policy?: string } = {}): Promise<void> {
  await page.addInitScript(
    ({ ads, overrides }) => {
      if (sessionStorage.getItem('__qa_seeded')) return;
      sessionStorage.setItem('__qa_seeded', '1');
      localStorage.setItem('ads-consent', ads ? 'on' : 'off');
      localStorage.setItem(
        'consent.v1',
        JSON.stringify({ v: 1, ads, ts: overrides.ts ?? Date.now(), policy: overrides.policy ?? 'v2' }),
      );
    },
    { ads, overrides },
  );
}

const banner = (page: Page) =>
  page
    .getByRole('region', { name: /privacidade|cookies|consentimento|privacy|consent/i })
    .or(page.getByRole('dialog', { name: /privacidade|cookies|consentimento|privacy|consent/i }));

test('nenhuma requisição de anúncio antes do consentimento, em nenhuma página', async ({ page }) => {
  const pages = await allPages(page);
  const hits = trackAdRequests(page);
  for (const { path } of pages) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    // rolar até o fim para disparar lazy-load
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
  }
  expect(hits.map((r) => r.url())).toEqual([]);
  // estado inicial do bootstrap
  await expect(page.locator('html')).toHaveAttribute('data-ads', 'unset');
});

test('valor adulterado em localStorage não libera anúncios', async ({ page }) => {
  const hits = trackAdRequests(page);
  await page.addInitScript(() => localStorage.setItem('ads-consent', 'yes'));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('html')).toHaveAttribute('data-ads', 'unset');
  expect(hits.map((r) => r.url())).toEqual([]);
});

test('flag "on" sem registro consent.v1 não vale: banner aparece e data-ads=unset', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ads-consent', 'on'));
  await page.goto('/');
  await expect(banner(page)).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-ads', 'unset');
});

test('escolha válida (consent.v1) esconde o banner e aplica data-ads', async ({ page }) => {
  await seedConsent(page, false);
  await page.goto('/');
  await expect(banner(page)).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-ads', 'off');
});

test('registro com mais de 12 meses ou outra política reabre o banner', async ({ page, context }) => {
  await seedConsent(page, true, { ts: Date.now() - 366 * 24 * 60 * 60 * 1000 });
  await page.goto('/');
  await expect(banner(page)).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-ads', 'unset');

  const page2 = await context.newPage();
  await seedConsent(page2, true, { policy: 'v0' }); // nova aba: sessionStorage limpo, semeia de novo
  await page2.goto('/en/');
  await expect(banner(page2)).toBeVisible();
});

test.describe('banner de consentimento', () => {
  for (const locale of ['pt', 'en'] as const) {
    const home = locale === 'pt' ? '/' : '/en/';

    test(`aparece na 1ª visita, Aceitar e Recusar com mesmo destaque (${locale})`, async ({ page }) => {
      await page.goto(home);
      const b = banner(page);
      await expect(b).toBeVisible();
      const accept = b.getByRole('button', { name: ui[locale].accept });
      const reject = b.getByRole('button', { name: ui[locale].reject });
      await expect(accept).toBeVisible();
      await expect(reject).toBeVisible();
      // LGPD: recusar não pode ser mais difícil que aceitar
      const [ba, br] = [await accept.boundingBox(), await reject.boundingBox()];
      expect(Math.abs((ba?.height ?? 0) - (br?.height ?? 0))).toBeLessThanOrEqual(2);
      expect(br?.height ?? 0).toBeGreaterThanOrEqual(44);
      // banner não cobre o conteúdo principal por inteiro / não bloqueia o skip link
      await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    });

    test(`Recusar: sem anúncio, decisão persiste e banner some (${locale})`, async ({ page }) => {
      const hits = trackAdRequests(page);
      await page.goto(home);
      await banner(page).getByRole('button', { name: ui[locale].reject }).click();
      await expect(banner(page)).toBeHidden();
      await expect(page.locator('html')).toHaveAttribute('data-ads', 'off');
      expect(await page.evaluate(() => localStorage.getItem('ads-consent'))).toBe('off');

      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(banner(page)).toBeHidden();
      await page.goto(locale === 'pt' ? '/projetos/' : '/en/projects/');
      await page.waitForLoadState('networkidle');
      expect(hits.map((r) => r.url())).toEqual([]);
      await expect(page.locator('ins.adsbygoogle[data-adsbygoogle-status]')).toHaveCount(0);
    });

    test(`Aceitar: grava consentimento e só então permite o script de anúncios (${locale})`, async ({ page }) => {
      const hits = trackAdRequests(page);
      await page.goto(home);
      await page.waitForLoadState('networkidle');
      expect(hits).toHaveLength(0);
      await banner(page).getByRole('button', { name: ui[locale].accept }).click();
      await expect(banner(page)).toBeHidden();
      await expect(page.locator('html')).toHaveAttribute('data-ads', 'on');
      expect(await page.evaluate(() => localStorage.getItem('ads-consent'))).toBe('on');
      // Requisições a pagead2 só acontecem se o build tiver PUBLIC_ADS_ENABLED=true;
      // aqui garantimos apenas que nenhuma ocorreu ANTES do clique (acima).
    });

    test(`"Preferências de privacidade" no rodapé reabre o banner e permite revogar (${locale})`, async ({ page }) => {
      await seedConsent(page, true);
      await page.goto(home);
      await expect(banner(page)).toBeHidden();
      await page.getByRole('contentinfo').getByRole('button', { name: ui[locale].privacyPrefs }).click();
      await expect(banner(page)).toBeVisible();
      await banner(page).getByRole('button', { name: ui[locale].reject }).click();
      expect(await page.evaluate(() => localStorage.getItem('ads-consent'))).toBe('off');
    });
  }
});
