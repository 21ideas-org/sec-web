import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_NAME } from '../../consts.ts';
import { enRssItem } from '../../incident-rss.ts';
import { enSubscriptionPosts } from '../../lib.ts';

export async function GET(context: APIContext) {
  const posts = await enSubscriptionPosts();
  return rss({
    title: `${SITE_NAME} · English`,
    description: 'Bitcoin security alerts in English.',
    site: new URL('/en/', context.site!),
    items: posts.map(entry => enRssItem(entry)),
    customData: '<language>en</language>',
  });
}
