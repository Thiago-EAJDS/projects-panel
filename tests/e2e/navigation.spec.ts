import { expect, test, type Page } from '@playwright/test';
import { pathOf, routePairs, ui, type Locale } from './support/routes.ts';

const locales: Locale[] = ['pt', 'en'];

for (const locale of locales) {
  test.describe(`navegação (${locale})`, () => {
    const home = locale === 'pt' ? '/' : '/en/';

    test('links da navegação principal levam às páginas e marcam aria-current', async ({ page }) => {
      const labels = ui[locale].nav;
      for (const [key, label] of Object.entries(labels)) {
        await page.goto(home);
        const nav = page.getByRole('navigation', { name: ui[locale].mainNav });
        await openMobileMenuIfPresent(page, locale);
        await nav.getByRole('link', { name: label, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`${pathOf(key, locale)}$`));
        // no mobile o menu fecha ao navegar; links ocultos não entram no getByRole
        await openMobileMenuIfPresent(page, locale);
        await expect(
          page.getByRole('navigation', { name: ui[locale].mainNav }).getByRole('link', { name: label, exact: true }),
        ).toHaveAttribute('aria-current', 'page');
      }
    });

    test('skip link é o primeiro foco e leva ao <main>', async ({ page, isMobile }) => {
      test.skip(isMobile, 'Tab via teclado só faz sentido no desktop');
      await page.goto(home);
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: ui[locale].skip });
      await expect(skip).toBeFocused();
      await skip.press('Enter');
      await expect(page).toHaveURL(/#main$/);
    });

    test('sem rolagem horizontal no viewport atual', async ({ page }) => {
      for (const pair of routePairs) {
        await page.goto(pair[locale]);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `overflow horizontal em ${pair[locale]}`).toBeLessThanOrEqual(0);
      }
    });

    test('alvos de toque da navegação têm pelo menos 44×44 px', async ({ page, isMobile }) => {
      test.skip(!isMobile, 'regra de alvo de toque avaliada nos viewports móveis');
      await page.goto(home);
      await openMobileMenuIfPresent(page, locale);
      const links = page.getByRole('navigation', { name: ui[locale].mainNav }).getByRole('link');
      for (const link of await links.all()) {
        const box = await link.boundingBox();
        expect(box, 'link visível').not.toBeNull();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
        expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
      }
    });

    test.describe('menu móvel', () => {
      test.fixme(true, 'UI ainda não existe: botão de menu com aria-expanded/aria-controls');

      test('abre e fecha com botão, Esc devolve o foco', async ({ page, isMobile }) => {
        test.skip(!isMobile, 'menu colapsado só em telas estreitas');
        await page.goto(home);
        const button = page.getByRole('button', { name: ui[locale].menu });
        const nav = page.getByRole('navigation', { name: ui[locale].mainNav });
        await expect(button).toHaveAttribute('aria-expanded', 'false');
        await expect(nav.getByRole('link').first()).toBeHidden();

        await button.click();
        await expect(button).toHaveAttribute('aria-expanded', 'true');
        const controls = await button.getAttribute('aria-controls');
        expect(controls).toBeTruthy();
        await expect(page.locator(`#${controls}`)).toBeVisible();
        await expect(nav.getByRole('link', { name: ui[locale].nav.projects, exact: true })).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(button).toHaveAttribute('aria-expanded', 'false');
        await expect(button).toBeFocused();
      });

      test('no desktop o menu não é colapsado', async ({ page, isMobile }) => {
        test.skip(isMobile, 'somente desktop');
        await page.goto(home);
        await expect(page.getByRole('button', { name: ui[locale].menu })).toBeHidden();
        await expect(
          page.getByRole('navigation', { name: ui[locale].mainNav }).getByRole('link').first(),
        ).toBeVisible();
      });
    });
  });
}

/** Abre o menu móvel se ele existir (quando a UI chegar, os testes acima seguem válidos). */
async function openMobileMenuIfPresent(page: Page, locale: Locale): Promise<void> {
  const button = page.getByRole('button', { name: ui[locale].menu });
  if (
    (await button.count()) > 0 &&
    (await button.isVisible()) &&
    (await button.getAttribute('aria-expanded')) === 'false'
  ) {
    await button.click();
  }
}
