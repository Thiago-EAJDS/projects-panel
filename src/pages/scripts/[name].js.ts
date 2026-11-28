import type { APIRoute, GetStaticPaths } from 'astro';

/**
 * Serves each src/scripts/modules/<name>.js verbatim at /scripts/<name>.js
 * (not bundled, not inlined). Loaded by /scripts/main.js; see its header.
 */
const modules = import.meta.glob<string>('../../scripts/modules/*.js', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const getStaticPaths = (() =>
  Object.entries(modules).map(([path, source]) => ({
    params: { name: (path.split('/').pop() ?? '').replace(/\.js$/, '') },
    props: { source },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(String(props['source']), { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
