import type { APIContext } from 'astro';
import { isEnHistoricalImport } from '../../../en-historical-import.ts';
import { enRssItem } from '../../../incident-rss.ts';
import { enPublishedPosts } from '../../../lib.ts';
import { productRss, productRssPaths, type ProductRssProps } from '../../../product-rss.ts';

export async function getStaticPaths() {
  return productRssPaths(
    await enPublishedPosts(),
    entry => isEnHistoricalImport(entry.id) ? entry.data.pubDate : entry.data.enPublishedAt,
    enRssItem,
  );
}

export function GET({ site, props }: APIContext<ProductRssProps>) {
  return productRss(site!, 'en', props);
}
