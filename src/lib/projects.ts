/**
 * Project collection access. Sorting and body splitting live here so pages
 * stay dumb. Build fails (throws) on malformed bodies.
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { PROJECTS_DIR } from '../config/content.ts';
import type { Locale } from '../i18n/locales.ts';
import { renderMarkdown } from './markdown.ts';
import { splitLocalizedBody } from './md-sections.ts';

export type Project = CollectionEntry<'projects'>;

/**
 * Same rule as the glob loader (PROJECTS_PATTERN in config/content.ts).
 * An empty catalogue is valid, but `getCollection` warns on it; skip the call.
 */
function hasPublishableFiles(): boolean {
  const dir = join(process.cwd(), PROJECTS_DIR);
  if (!existsSync(dir)) return false;
  return readdirSync(dir, { recursive: true, withFileTypes: true }).some(
    (e) => e.isFile() && e.name.endsWith('.md') && !e.name.startsWith('_'),
  );
}

export async function getProjects(): Promise<Project[]> {
  if (!hasPublishableFiles()) return [];
  const entries = await getCollection('projects');
  for (const entry of entries) {
    if (entry.id !== entry.data.slug) {
      throw new Error(`Project "${entry.filePath ?? entry.id}": id/slug mismatch`);
    }
  }
  return entries.sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) || b.data.updatedAt.getTime() - a.data.updatedAt.getTime(),
  );
}

/** Sanitised HTML for one language half of the project body. */
export async function renderProjectBody(project: Project, locale: Locale): Promise<string> {
  const halves = splitLocalizedBody(project.body ?? '', project.filePath ?? project.id);
  return renderMarkdown(halves[locale]);
}
