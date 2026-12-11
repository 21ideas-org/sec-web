import type { APIContext } from 'astro';
import { incidentJson } from '../../incident-json.ts';
import { enSubscriptionPosts } from '../../lib.ts';

export async function GET({ site }: APIContext) {
  return incidentJson(await enSubscriptionPosts(), site!, 'en');
}
