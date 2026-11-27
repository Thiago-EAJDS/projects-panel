import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { PROJECTS_DIR, PROJECTS_PATTERN } from './config/content.ts';
import { contentDomains } from './config/site.ts';
import { checkUrl } from './lib/url.ts';

export const platforms = ['windows', 'linux', 'macos', 'android', 'ios', 'web', 'cli'] as const;
export const statuses = ['ativo', 'beta', 'arquivado'] as const;

const nonEmpty = z.string().trim().min(1);
const localized = z.object({ pt: nonEmpty, en: nonEmpty }).strict();

/** https + allowlisted host, or the build fails with the reason. */
const allowedUrl = z.string().superRefine((value, ctx) => {
  const result = checkUrl(value, contentDomains);
  if (!result.ok) ctx.addIssue({ code: 'custom', message: result.reason });
});

/**
 * The glob loader warns when no file matches. An empty catalogue is a valid
 * state, so that single message is dropped; every other warning passes through.
 */
function projectsLoader() {
  const inner = glob({ base: `./${PROJECTS_DIR}`, pattern: PROJECTS_PATTERN });
  return {
    ...inner,
    load: (context: Parameters<typeof inner.load>[0]) => {
      const logger = new Proxy(context.logger, {
        get(target, prop, receiver) {
          if (prop === 'warn') {
            return (message: string) => {
              if (!message.startsWith('No files found matching')) target.warn(message);
            };
          }
          const value: unknown = Reflect.get(target, prop, receiver);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      });
      return inner.load({ ...context, logger });
    },
  };
}

const projects = defineCollection({
  loader: projectsLoader(),
  schema: ({ image }) =>
    z
      .object({
        title: nonEmpty,
        slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be kebab-case [a-z0-9-]'),
        summary: localized,
        tags: z.array(nonEmpty).default([]),
        platforms: z.array(z.enum(platforms)).min(1),
        license: nonEmpty,
        repoUrl: allowedUrl,
        downloadUrl: allowedUrl,
        version: nonEmpty,
        updatedAt: z.coerce.date(),
        screenshots: z.array(z.object({ src: image(), alt: localized }).strict()).default([]),
        featured: z.boolean().default(false),
        status: z.enum(statuses),
        disclaimer: localized.optional(),
        /** false = no <AdSlot> on this project's pages (policy-risky content). */
        ads: z.boolean().default(true),
      })
      .strict(),
});

export const collections = { projects };
