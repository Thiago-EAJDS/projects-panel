import type { Page } from '@playwright/test';

export type Locale = 'pt' | 'en';

export interface RoutePair {
  key: string;
  pt: string;
  en: string;
  /** Página onde AdSlot é proibido (política: privacidade, legal, doações). */
  noAds?: boolean;
}

/** Rotas estáticas com espelho pt/en. Projetos individuais são descobertos em runtime. */
export const routePairs: readonly RoutePair[] = [
  { key: 'home', pt: '/', en: '/en/' },
  { key: 'projects', pt: '/projetos/', en: '/en/projects/' },
  { key: 'support', pt: '/apoie/', en: '/en/support/', noAds: true },
  { key: 'about', pt: '/sobre/', en: '/en/about/' },
  { key: 'contact', pt: '/contato/', en: '/en/contact/' },
  { key: 'privacy', pt: '/privacidade/', en: '/en/privacy/', noAds: true },
  { key: 'legal', pt: '/aviso-legal/', en: '/en/legal/', noAds: true },
];

export const NOT_FOUND_PATH = '/esta-pagina-nao-existe/';

export const htmlLang: Record<Locale, string> = { pt: 'pt-BR', en: 'en' };

/** Textos de UI usados como nome acessível (espelham src/i18n/{pt,en}.ts). */
export const ui = {
  pt: {
    mainNav: 'Navegação principal',
    switchTo: 'English',
    skip: 'Pular para o conteúdo',
    nav: { projects: 'Projetos', support: 'Apoie', about: 'Sobre', contact: 'Contato' },
    download: 'Baixar',
    repository: 'Código no GitHub',
    ad: 'Publicidade',
    notFound: 'Página não encontrada',
    accept: /^aceitar/i,
    reject: /^recusar/i,
    privacyPrefs: 'Preferências de privacidade',
    menu: /menu/i,
    theme: /tema|modo (claro|escuro)/i,
    search: /buscar|pesquisar/i,
    copy: /copiar/i,
    copied: /copiad/i,
  },
  en: {
    mainNav: 'Main navigation',
    switchTo: 'Português',
    skip: 'Skip to content',
    nav: { projects: 'Projects', support: 'Support', about: 'About', contact: 'Contact' },
    download: 'Download',
    repository: 'Source on GitHub',
    ad: 'Advertisements',
    notFound: 'Page not found',
    accept: /^accept/i,
    reject: /^(reject|decline)/i,
    privacyPrefs: 'Privacy preferences',
    menu: /menu/i,
    theme: /theme|(light|dark) mode/i,
    search: /search/i,
    copy: /copy/i,
    copied: /copied/i,
  },
} as const;

export function pathOf(key: string, locale: Locale): string {
  const pair = routePairs.find((r) => r.key === key);
  if (!pair) throw new Error(`rota desconhecida: ${key}`);
  return pair[locale];
}

/** Remove barra final (exceto raiz). Só para comparações tolerantes; o site é canônico COM barra (trailingSlash: 'always'). */
export function normalizePath(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

/** Slugs de projeto listados em /projetos (vazio se ainda não há projetos publicados). */
export async function discoverProjectSlugs(page: Page): Promise<string[]> {
  await page.goto('/projetos/');
  const hrefs = await page
    .locator('main a[href^="/projetos/"]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
  const slugs = hrefs
    .map((h) => /^\/projetos\/([a-z0-9-]+)\/?$/.exec(h)?.[1])
    .filter((s): s is string => typeof s === 'string');
  return [...new Set(slugs)];
}

/** Todas as páginas (pt+en), incluindo projetos descobertos. */
export async function allPages(page: Page): Promise<{ path: string; locale: Locale; key: string }[]> {
  const list = routePairs.flatMap((p) => [
    { path: p.pt, locale: 'pt' as const, key: p.key },
    { path: p.en, locale: 'en' as const, key: p.key },
  ]);
  for (const slug of await discoverProjectSlugs(page)) {
    list.push({ path: `/projetos/${slug}/`, locale: 'pt', key: `project:${slug}` });
    list.push({ path: `/en/projects/${slug}/`, locale: 'en', key: `project:${slug}` });
  }
  return list;
}
