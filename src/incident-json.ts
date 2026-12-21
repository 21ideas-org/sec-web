import { displayAudience } from './audience.ts';
import type { EnIncident } from './en-incidents.ts';
import { instructionWarning } from './instruction-safety.ts';
import { plainIncidentProse, type Incident, type SubscriptionPost } from './lib.ts';
import { productLabel, vendorLabel } from './product.ts';
import { displaySourceLinks, type SourceLink } from './source-links.ts';
import { supportedStatusTags } from './status.ts';

/** Legacy content accepts a wider range of URLs than the public JSON contract. */
function isPublicSource({ url, sourceUrlHasControl }: SourceLink & { sourceUrlHasControl?: boolean }): boolean {
  if (sourceUrlHasControl) return false;
  if (!/^https?:\/\/[^/\\?#\s]+/i.test(url) || /[\\\s]/u.test(url)) return false;
  const parsed = URL.parse(url);
  return parsed !== null && !parsed.username && !parsed.password;
}

// Clients may show the action on its own. Keep either field safe without the other.
function publicProse(data: Incident['data'] | EnIncident['data'], locale: 'ru' | 'en') {
  if (data.unsafeInstruction) {
    const warning = instructionWarning(undefined, locale);
    return { description: warning.title, action: warning.action };
  }
  if (data.hijacked) {
    return locale === 'en'
      ? {
          description: 'The official vendor account appears to be compromised.',
          action: 'Do not follow links from its posts or enter your seed anywhere.',
        }
      : {
          description: 'Похоже, официальный аккаунт вендора угнан.',
          action: 'Не переходите по ссылкам из его постов и никуда не вводите seed.',
        };
  }
  return {
    description: plainIncidentProse(data.description),
    action: data.action?.trim() ? plainIncidentProse(data.action) : undefined,
  };
}

function publicItem(entry: SubscriptionPost<Incident | EnIncident>, site: URL, locale: 'ru' | 'en') {
  const { data, id } = entry;
  const prefix = locale === 'en' ? '/en' : '/ru';
  return {
    id,
    url: new URL(prefix + '/incidents/' + id + '/', site).href,
    title: plainIncidentProse(data.title),
    ...publicProse(data, locale),
    pubDate: data.pubDate.toISOString(),
    ...('enPublishedAt' in data && { enPublishedAt: data.enPublishedAt.toISOString() }),
    statusTags: supportedStatusTags(data),
    audience: displayAudience(data.audience).flatMap(({ id }) => id ? [id] : []),
    links: displaySourceLinks(data.links.filter(isPublicSource), data),
    product: productLabel(data.product),
    vendor: vendorLabel(data.vendor),
    productIds: entry.productIds,
    incidentKey: data.incidentKey || undefined,
    parent: data.parent || undefined,
    unsafeInstruction: data.unsafeInstruction || undefined,
    hijacked: data.hijacked || undefined,
  };
}

/** Optional fields with undefined values are omitted on the wire. */
export function incidentJson(posts: SubscriptionPost<Incident>[], site: URL, locale: 'ru'): Response;
export function incidentJson(posts: SubscriptionPost<EnIncident>[], site: URL, locale: 'en'): Response;
export function incidentJson(posts: SubscriptionPost<Incident | EnIncident>[], site: URL, locale: 'ru' | 'en'): Response {
  return Response.json({ version: 2, items: posts.map(entry => publicItem(entry, site, locale)) });
}
