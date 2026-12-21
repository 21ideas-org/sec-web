import type { RSSFeedItem, RSSOptions } from '@astrojs/rss';
import { SITE_URL } from './consts.ts';
import { pilotOrigins } from '../push-pilot/config.mjs';

const legacyOrigin = new URL('https://sec.21ideas.org');

export type SiteRssOptions = Omit<RSSOptions, 'items'> & { items: RSSFeedItem[] };

/** Astro defaults each GUID to its link. Supply the existing identity explicitly for every site feed. */
export function preserveRssGuids(options: SiteRssOptions): SiteRssOptions {
  const canonicalOrigin = pilotOrigins()?.site ?? SITE_URL;
  return {
    ...options,
    items: options.items.map((item) => {
      if (!item.link || item.customData !== undefined) {
        throw new Error('A site RSS item must have a link and no custom item metadata');
      }
      const link = new URL(item.link, options.site);
      if (link.origin !== canonicalOrigin || link.username || link.password) {
        throw new Error('A site RSS item must link to the canonical site');
      }
      const guid = new URL(link);
      if (canonicalOrigin === SITE_URL) guid.host = legacyOrigin.host;
      const escaped = guid.href.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      return {
        ...item,
        link: link.href,
        customData: `<guid isPermaLink="true">${escaped}</guid>`,
      };
    }),
  };
}
