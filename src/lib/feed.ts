import rss from '@astrojs/rss';
import { site } from '../config/site.ts';
import { pathFor, t, type Locale } from '../i18n/index.ts';
import { getProjects } from './projects.ts';

export async function projectsFeed(locale: Locale, siteUrl: URL | undefined): Promise<Response> {
  const projects = await getProjects();
  return rss({
    title: `${site.name} — ${t(locale).pages.projects.title}`,
    description: t(locale).meta.defaultDescription,
    site: siteUrl ?? site.url,
    items: projects.map((p) => ({
      title: p.data.title,
      description: p.data.summary[locale],
      link: pathFor({ route: 'project', slug: p.data.slug }, locale),
      pubDate: p.data.updatedAt,
      categories: p.data.tags,
    })),
    customData: `<language>${locale === 'pt' ? 'pt-BR' : 'en'}</language>`,
  });
}
