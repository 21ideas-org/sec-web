import type { RSSFeedItem } from '@astrojs/rss';
import { SITE_NAME } from './consts.ts';
import { incidentRss } from './incident-rss.ts';
import { productRssPath, productSubscriptionIds, productSubscriptionLabel, type ProductSubscriptionId } from './product-subscriptions.ts';

type Locale = 'ru' | 'en';
type ProductPost = { id: string; productIds: readonly string[] };
export type ProductRssProps = { id: ProductSubscriptionId; items: RSSFeedItem[] };

// Fixed launch date for the service entry in feeds that have yet to receive an alert.
const PRODUCT_RSS_LAUNCH = new Date('2026-12-12T00:00:00.000Z');

export function productRssPaths<T extends ProductPost>(
  posts: T[],
  publishedAt: (post: T) => Date,
  toItem: (post: T, date: Date) => RSSFeedItem,
) {
  const history = posts.filter(post => post.productIds.length)
    .map(post => ({ post, date: publishedAt(post) }))
    .sort((a, b) => b.date.valueOf() - a.date.valueOf() ||
      (a.post.id < b.post.id ? -1 : a.post.id > b.post.id ? 1 : 0))
    .map(({ post, date }) => ({ productIds: post.productIds, item: toItem(post, date) }));

  return productSubscriptionIds.map(id => ({
    params: { id },
    props: { id, items: history.filter(post => post.productIds.includes(id)).map(post => post.item) },
  }));
}

export function productRss(site: URL, locale: Locale, { id, items }: ProductRssProps) {
  const name = productSubscriptionLabel(id, locale);
  const prefix = locale === 'en' ? '/en/' : '/';
  // An absolute self link also supplies the stable GUID, with no HTML page dependency.
  const intro: RSSFeedItem = {
    title: locale === 'en' ? `About the ${name} feed` : `О ленте «${name}»`,
    description: locale === 'en'
      ? 'There were no alerts for this topic when the feed launched. Add this feed to your RSS reader to follow future alerts.'
      : 'На момент запуска этой ленты оповещений по теме ещё не было. Добавьте ленту в RSS-ридер, чтобы получать новые оповещения.',
    pubDate: PRODUCT_RSS_LAUNCH,
    link: new URL(productRssPath(id, locale), site).href,
  };
  return incidentRss({
    title: `${SITE_NAME} · ${name}`,
    description: locale === 'en' ? `Bitcoin security alerts for ${name}.` : `Оповещения о безопасности Биткоина по теме «${name}».`,
    site: new URL(prefix, site),
    items: items.length ? items : [intro],
    customData: `<language>${locale}</language>`,
  });
}
