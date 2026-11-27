/**
 * i18n utilities: dictionaries, route map with translated paths, hreflang
 * alternates. pt-BR lives at "/", English at "/en/".
 * Pure module (no astro:* imports): also used by astro.config.ts (sitemap).
 */
import { en } from './en.ts';
import { defaultLocale, localeMeta, locales, type Locale } from './locales.ts';
import { pt, type Dictionary } from './pt.ts';

export { defaultLocale, localeMeta, locales, type Locale };

const dictionaries: Record<Locale, Dictionary> = { pt, en };

export function t(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/**
 * Equivalent routes. Keys are stable identifiers; values are paths per locale.
 * Always with a trailing slash (astro.config: trailingSlash "always", build.format
 * "directory"), so canonical, hreflang and sitemap URLs are identical.
 */
export const routes = {
  home: { pt: '/', en: '/en/' },
  projects: { pt: '/projetos/', en: '/en/projects/' },
  support: { pt: '/apoie/', en: '/en/support/' },
  about: { pt: '/sobre/', en: '/en/about/' },
  contact: { pt: '/contato/', en: '/en/contact/' },
  privacy: { pt: '/privacidade/', en: '/en/privacy/' },
  legal: { pt: '/aviso-legal/', en: '/en/legal/' },
} as const satisfies Record<string, Record<Locale, `/${string}/` | '/'>>;

export type RouteKey = keyof typeof routes;

/** A page identity, resolvable to a path in any locale. */
export type PageRef = { route: RouteKey } | { route: 'project'; slug: string };

export function pathFor(ref: PageRef, locale: Locale): string {
  if (ref.route === 'project') {
    return `${routes.projects[locale]}${encodeURIComponent(ref.slug)}/`;
  }
  return routes[ref.route][locale];
}

export interface Alternate {
  hreflang: string;
  href: string;
}

/** hreflang links for a page: every locale + x-default (pt). Absolute URLs. */
export function alternatesFor(ref: PageRef, siteUrl: string): Alternate[] {
  const list: Alternate[] = locales.map((l) => ({
    hreflang: localeMeta[l].hreflang,
    href: new URL(pathFor(ref, l), siteUrl).href,
  }));
  list.push({ hreflang: 'x-default', href: new URL(pathFor(ref, defaultLocale), siteUrl).href });
  return list;
}

/** Reverse lookup (used by the sitemap): pathname -> page identity + locale. */
export function resolvePath(pathname: string): { ref: PageRef; locale: Locale } | null {
  const clean = pathname.endsWith('/') ? pathname : `${pathname}/`;
  for (const [key, paths] of Object.entries(routes) as [RouteKey, Record<Locale, string>][]) {
    for (const locale of locales) {
      if (paths[locale] === clean) return { ref: { route: key }, locale };
    }
  }
  for (const locale of locales) {
    const prefix = routes.projects[locale];
    if (clean.startsWith(prefix)) {
      const slug = decodeURIComponent(clean.slice(prefix.length, -1));
      if (/^[a-z0-9-]+$/.test(slug)) return { ref: { route: 'project', slug }, locale };
    }
  }
  return null;
}
