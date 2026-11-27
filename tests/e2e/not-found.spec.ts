import { expect, test } from '@playwright/test';
import { NOT_FOUND_PATH, ui } from './support/routes.ts';

for (const path of [NOT_FOUND_PATH, '/en/this-page-does-not-exist/', '/projetos/slug-inexistente/']) {
  test(`404 bilíngue em ${path}`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: ui.pt.notFound })).toBeVisible();
    await expect(page.getByRole('heading', { name: ui.en.notFound })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

    // seção em inglês marcada com lang="en"
    await expect(page.locator('section[lang="en"]')).toHaveCount(1);

    // links de volta para as duas home pages
    await page.getByRole('link', { name: 'Voltar ao início' }).click();
    await expect(page).toHaveURL((u) => u.pathname === '/');
    await page.goto(path);
    await page.locator('section[lang="en"]').getByRole('link').first().click();
    await expect(page).toHaveURL((u) => /^\/en\/?$/.test(u.pathname));
  });
}
