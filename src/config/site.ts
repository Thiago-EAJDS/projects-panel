/**
 * Single source of truth for site-wide configuration.
 *
 * Pure module: no `astro:*` imports, so it also runs under `node --test`
 * and in build scripts. `import.meta.env` only exists inside Astro/Vite,
 * hence the optional chaining.
 */

export const DEFAULT_SITE_URL = 'https://thiagodev-projects.vercel.app';

/** Validates and normalises the canonical site URL (https, no trailing slash). */
export function resolveSiteUrl(raw: string | undefined): string {
  const value = raw?.trim() || DEFAULT_SITE_URL;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`PUBLIC_SITE_URL is not a valid URL: "${value}"`);
  }
  const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !(isLocal && url.protocol === 'http:')) {
    throw new Error(`PUBLIC_SITE_URL must use https:// (got "${value}")`);
  }
  return url.origin;
}

export const site = {
  name: 'Thiago.dev Projects',
  url: resolveSiteUrl(import.meta.env?.PUBLIC_SITE_URL),
  author: 'Thiago Araújo',
  email: 'thiagoeajds.dev@gmail.com',
  instagram: {
    user: 'thiagoeajds.dev',
    url: 'https://www.instagram.com/thiagoeajds.dev/',
  },
  linkedin: {
    label: 'thiago-dev',
    url: 'https://www.linkedin.com/in/thiago-dev-952368452/',
  },
  github: {
    user: 'Thiago-EAJDS',
    url: 'https://github.com/Thiago-EAJDS',
  },
} as const;

/**
 * Hosts allowed in project `repoUrl` / `downloadUrl` (exact hostname match,
 * no implicit subdomains). Extend deliberately; every entry is a trust decision.
 *
 * `objects.githubusercontent.com` / `release-assets.githubusercontent.com` are
 * intentionally NOT listed: they are short-lived signed redirect targets of
 * `https://github.com/<owner>/<repo>/releases/download/...`. Link the stable
 * github.com URL instead.
 */
export const contentDomains: readonly string[] = ['github.com'];

/** Hosts allowed for any external link rendered by components (superset of contentDomains). */
export const externalLinkDomains: readonly string[] = [
  ...contentDomains,
  'www.paypal.com',
  'www.instagram.com',
  'www.linkedin.com',
];

export const donate = {
  pix: {
    /** EVP (random) key. Public by nature: it is shown on the page. */
    key: 'a12b1380-8f63-4e60-a290-eb628c22cb1b',
    /** Name shown to humans. */
    receiverDisplayName: 'Thiago Araújo',
    /** Name in the BR Code (ASCII, max 25). Accents are stripped by lib/pix.ts anyway. */
    receiverName: 'THIAGO ARAUJO',
    /** City in the BR Code (ASCII, max 15). */
    city: 'TERESINA',
  },
  paypal: {
    url: 'https://www.paypal.com/donate/?business=2Y9BLCCJ36MRG&no_recurring=0&item_name=Opa%2C+qualquer+valor+aqui+doado+j%C3%A1+vai+ajudar+muito%21+Passa+algum+contato+seu+ae%21+Envio+um+agradecimento+pessoal.&currency_code=BRL',
  },
} as const;
