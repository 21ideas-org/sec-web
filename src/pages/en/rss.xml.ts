import type { APIContext } from 'astro';
import { HOME_PATH, SITE_NAME } from '../../consts.ts';
import { incidentRss, enRssItem } from '../../incident-rss.ts';
import { enSubscriptionPosts } from '../../lib.ts';

export async function GET(context: APIContext) {
  const posts = await enSubscriptionPosts();
  return incidentRss({
    title: `${SITE_NAME} · English`,
    description: 'Bitcoin security alerts in English.',
    site: new URL(HOME_PATH.en, context.site!),
    items: posts.map(entry => enRssItem(entry)),
    customData: '<language>en</language>',
  });
}
