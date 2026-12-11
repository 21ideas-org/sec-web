import type { APIContext } from 'astro';
import { incidentJson } from '../incident-json.ts';
import { ruSubscriptionPosts } from '../lib.ts';

export async function GET({ site }: APIContext) {
  return incidentJson(await ruSubscriptionPosts(), site!, 'ru');
}
