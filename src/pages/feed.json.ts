import type { APIContext } from 'astro';
import { SITE_DESCRIPTION, SITE_NAME } from '../consts.ts';
import { jsonFeed } from '../json-feed.ts';
import { ruSubscriptionPosts } from '../lib.ts';

/**
 * JSON Feed with exactly the entries of `/rss.xml` (`ruSubscriptionPosts`: the newest 50 own
 * publications, without the external chronicle).
 */
export async function GET(context: APIContext) {
  const site = context.site!.toString();
  const feed = jsonFeed(
    (await ruSubscriptionPosts()).map((e) => ({ id: e.id, date: e.data.pubDate, data: e.data })),
    {
      locale: 'ru',
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      homePageUrl: new URL('/', site).toString(),
      feedUrl: new URL('/feed.json', site).toString(),
      incidentPath: '/incidents/',
      site,
    },
  );
  return new Response(JSON.stringify(feed, null, 2), {
    headers: { 'Content-Type': 'application/feed+json; charset=utf-8' },
  });
}
