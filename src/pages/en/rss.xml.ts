import type { APIRoute } from 'astro';
import { projectsFeed } from '../../lib/feed.ts';

export const GET: APIRoute = ({ site }) => projectsFeed('en', site);
