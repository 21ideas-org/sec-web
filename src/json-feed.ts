// JSON Feed 1.1 (https://jsonfeed.org/version/1.1) built from the same entries and the same
// presentation boundaries as the RSS feeds: status via `displayUrgency`, audience via
// `displayAudience` (RU tags via `ruRssAudienceLabels`, like /rss.xml), source links via `displaySourceLinks` (hidden for unsafe instructions),
// product/vendor via `src/product.ts`. `reason`, raw links and Markdown bodies are never
// included. Custom fields live in the `_sec` extension object, as the spec allows.
import { displayAudience, ruRssAudienceLabels } from './audience.ts';
import { instructionWarning } from './instruction-safety.ts';
import { productLabel, vendorLabel } from './product.ts';
import { displaySourceLinks, type SourceLink } from './source-links.ts';
import { displayUrgency } from './status.ts';

export interface JsonFeedEntryData {
  title: string;
  description?: string;
  action?: string;
  product?: string;
  vendor?: string;
  audience?: readonly string[];
  links?: readonly SourceLink[];
  parent?: string;
  hijacked?: boolean;
  unsafeInstruction?: boolean;
  statusTags?: readonly string[];
  urgency?: readonly string[];
  [key: string]: unknown;
}

export interface JsonFeedEntry {
  id: string;
  date: Date;
  data: JsonFeedEntryData;
}

export interface JsonFeedOptions {
  locale: 'ru' | 'en';
  title: string;
  description: string;
  homePageUrl: string;
  feedUrl: string;
  /** Path prefix of incident pages, e.g. `/incidents/` or `/en/incidents/`. */
  incidentPath: string;
  site: string;
}

function contentText(data: JsonFeedEntryData, locale: 'ru' | 'en'): string {
  const vendor = vendorLabel(data.vendor);
  const warning = instructionWarning(vendor, locale);
  const hijack = locale === 'en'
    ? `The official ${vendor ?? 'vendor'} account appears to be compromised. Do not follow links from its posts or enter your seed anywhere.`
    : `Похоже, официальный аккаунт ${vendor ?? 'вендора'} угнан. Не переходите по ссылкам из его постов и никуда не вводите seed.`;
  const actionLabel = locale === 'en' ? 'Actions to take:' : 'Что делать:';
  return [
    data.unsafeInstruction && `${warning.title} ${warning.action}`,
    data.hijacked && hijack,
    data.description,
    data.action && `${actionLabel} ${data.action}`,
  ]
    .filter((part): part is string => typeof part === 'string' && part.trim() !== '')
    .join('\n\n');
}

export function jsonFeedItem(entry: JsonFeedEntry, options: JsonFeedOptions) {
  const d = entry.data;
  const url = new URL(`${options.incidentPath}${entry.id}/`, options.site).toString();
  const product = productLabel(d.product);
  const audience = displayAudience(d.audience ?? [], options.locale);
  const status = displayUrgency(d, options.locale);
  // Same categories as the matching RSS feed: the RU feed leaves out the legacy broad audience.
  const audienceLabels = options.locale === 'ru'
    ? ruRssAudienceLabels(d.audience ?? [])
    : audience.map(({ label }) => label);
  const tags = [...(product ? [product] : []), ...status, ...audienceLabels];
  return {
    id: url,
    url,
    title: d.title,
    ...(d.description ? { summary: d.description } : {}),
    content_text: contentText(d, options.locale),
    date_published: entry.date.toISOString(),
    ...(tags.length ? { tags } : {}),
    language: options.locale,
    _sec: {
      thread: d.parent ?? entry.id,
      ...(product ? { product } : {}),
      ...(vendorLabel(d.vendor) ? { vendor: vendorLabel(d.vendor) } : {}),
      status,
      audience: audience.flatMap(({ id }) => (id ? [id] : [])),
      unsafe_instruction: d.unsafeInstruction === true,
      hijacked: d.hijacked === true,
      sources: displaySourceLinks(d.links ?? [], d).map(({ label, url }) => ({ label, url })),
    },
  };
}

/** Newest first, like the RSS readers display it. */
export function jsonFeed(entries: readonly JsonFeedEntry[], options: JsonFeedOptions) {
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: options.title,
    description: options.description,
    home_page_url: options.homePageUrl,
    feed_url: options.feedUrl,
    language: options.locale,
    items: [...entries]
      .sort((a, b) => b.date.valueOf() - a.date.valueOf())
      .map((entry) => jsonFeedItem(entry, options)),
  };
}
