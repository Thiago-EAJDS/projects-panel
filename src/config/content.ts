/**
 * Where project Markdown lives. Pure module (node:process only): shared by
 * content.config.ts (glob loader) and lib/projects.ts (empty-catalogue check).
 *
 * CONTENT_FIXTURES=1 swaps the real catalogue for tests/fixtures/projects
 * (demo project for E2E/QA). Never in a deploy: the build refuses it there.
 */
const useFixtures = process.env['CONTENT_FIXTURES'] === '1';

if (useFixtures && (process.env['VERCEL'] || process.env['NETLIFY'] || process.env['CF_PAGES'])) {
  throw new Error('CONTENT_FIXTURES=1 is for local/CI tests only; refusing to build fixtures in a deploy.');
}

export const PROJECTS_DIR = useFixtures ? 'tests/fixtures/projects' : 'src/content/projects';
/** Same rule in the loader and in lib/projects.ts: `_*.md` files are ignored. */
export const PROJECTS_PATTERN = '**/[^_]*.md';
