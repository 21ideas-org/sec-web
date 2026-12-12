import type { APIContext } from 'astro';
import { ruRssItem } from '../../incident-rss.ts';
import { ruPublishedPosts } from '../../lib.ts';
import { productRss, productRssPaths, type ProductRssProps } from '../../product-rss.ts';

export async function getStaticPaths() {
  return productRssPaths(await ruPublishedPosts(), entry => entry.data.pubDate, ruRssItem);
}

export function GET({ site, props }: APIContext<ProductRssProps>) {
  return productRss(site!, 'ru', props);
}
