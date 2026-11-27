import type { APIRoute } from 'astro';
import source from '../../scripts/main.js?raw';

/** Serves src/scripts/main.js verbatim at /scripts/main.js (not bundled, not inlined). */
export const GET: APIRoute = () =>
  new Response(source, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
