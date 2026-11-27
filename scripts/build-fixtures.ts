/**
 * `npm run build:fixtures`: full build (prebuild + astro build + postbuild gate)
 * with CONTENT_FIXTURES=1, i.e. the demo catalogue in tests/fixtures/projects.
 * Cross-platform replacement for `CONTENT_FIXTURES=1 npm run build`.
 */
import { spawnSync } from 'node:child_process';

const result = spawnSync('npm', ['run', 'build'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, CONTENT_FIXTURES: '1' },
});
process.exit(result.status ?? 1);
