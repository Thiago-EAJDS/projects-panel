import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const isCI = !!process.env['CI'];

/** Matriz: 3 viewports × claro/escuro. Os idiomas (pt/en) são cobertos dentro de cada spec. */
const viewports = [
  { name: 'mobile-320', viewport: { width: 320, height: 640 }, mobile: true },
  { name: 'mobile-375', viewport: { width: 375, height: 667 }, mobile: true },
  { name: 'desktop-1280', viewport: { width: 1280, height: 800 }, mobile: false },
] as const;
const schemes = ['light', 'dark'] as const;

/** Specs que não dependem de viewport/tema rodam uma vez só. */
const STATIC_SPECS = /security-headers\.spec\.ts$/;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // exactOptionalPropertyTypes: omit the key locally instead of passing undefined.
  ...(isCI ? { workers: 2 } : {}),
  reporter: isCI ? [['list'], ['html', { open: 'never' }], ['github']] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'pt-BR',
  },
  projects: [
    {
      name: 'static',
      testMatch: STATIC_SPECS,
    },
    ...viewports.flatMap((vp) =>
      schemes.map((colorScheme) => ({
        name: `${vp.name}-${colorScheme}`,
        testIgnore: STATIC_SPECS,
        use: {
          ...devices['Desktop Chrome'],
          viewport: vp.viewport,
          isMobile: vp.mobile,
          hasTouch: vp.mobile,
          deviceScaleFactor: vp.mobile ? 2 : 1,
          colorScheme,
        },
      })),
    ),
  ],
  // Exige dist/ de `npm run build:fixtures` (demo + PUBLIC_ADS_PLACEHOLDERS=true).
  // Local: reutiliza um preview já aberto em :4321 (Astro 7 só permite UM preview por projeto).
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !isCI,
    timeout: 60_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
