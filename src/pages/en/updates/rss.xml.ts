import type { APIRoute } from 'astro';
import { projectUpdatesRss } from '../../../project-updates.ts';

export const GET: APIRoute = ({ site }) => projectUpdatesRss('en', site);
