import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import rehypeSanitize from 'rehype-sanitize';
import { resolveSiteUrl } from './src/config/site.ts';
import { alternatesFor, resolvePath } from './src/i18n/index.ts';

// Astro does not expose .env to the config file; Node can load it natively.
try {
  process.loadEnvFile();
} catch {
  // no .env file: rely on the real environment
}

const site = resolveSiteUrl(process.env['PUBLIC_SITE_URL']);

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // No Astro CSP: the single hashed inline bootstrap is verified post-build
  // by scripts/security-headers.ts (see docs/security-research.md, option A).
  markdown: {
    syntaxHighlight: false,
    processor: unified({ rehypePlugins: [rehypeSanitize] }),
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/?$/.test(new URL(page).pathname),
      serialize(item) {
        const match = resolvePath(new URL(item.url).pathname);
        if (match) {
          item.links = alternatesFor(match.ref, site).map(({ hreflang, href }) => ({ lang: hreflang, url: href }));
        }
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
