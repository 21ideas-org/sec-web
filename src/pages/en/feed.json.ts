import type { APIContext } from 'astro';
import { SITE_NAME } from '../../consts.ts';
import { isEnHistoricalImport } from '../../en-historical-import.ts';
import { jsonFeed } from '../../json-feed.ts';
import { allEnIncidents } from '../../lib.ts';

/** JSON Feed with the same entries as `/en/rss.xml`: frozen `enPublishedAt`, historical import excluded. */
export async function GET(context: APIContext) {
  const site = context.site!.toString();
  const feed = jsonFeed(
    (await allEnIncidents())
      .filter((entry) => !isEnHistoricalImport(entry.id))
      .map((entry) => ({ id: entry.id, date: entry.data.enPublishedAt, data: entry.data })),
    {
      locale: 'en',
      title: `${SITE_NAME} · English`,
      description: 'Bitcoin security alerts in English.',
      homePageUrl: new URL('/en/', site).toString(),
      feedUrl: new URL('/en/feed.json', site).toString(),
      incidentPath: '/en/incidents/',
      site,
    },
  );
  return new Response(JSON.stringify(feed, null, 2), {
    headers: { 'Content-Type': 'application/feed+json; charset=utf-8' },
  });
}
