import catalogue from './data/product-subscriptions.json' with { type: 'json' };
import editorial from './data/incident-product-ids.json' with { type: 'json' };

const byPublication = new Map(Object.entries(editorial));
const byProduct = new Map<string, string[]>([
  ['lnd, btcd, tapd, litd', ['lnd', 'btcd']],
]);

function normalized(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

for (const [id, { name, aliases }] of Object.entries(catalogue)) {
  const ids = id === 'bitaxe' ? ['bitaxe', 'mining'] : [id];
  for (const spelling of [id, name, ...aliases]) byProduct.set(normalized(spelling), ids);
}

/** A reviewed [] is final. Updates have their own slug and may address different subscribers. */
export function publicationProductIds(slug: string, product?: string): readonly string[] {
  return byPublication.get(slug) ?? byProduct.get(normalized(product ?? '')) ?? [];
}

export type ProductSubscriptionId = keyof typeof catalogue;

export const productSubscriptionIds: readonly ProductSubscriptionId[] =
  Object.keys(catalogue) as ProductSubscriptionId[];

const englishTopicNames: Partial<Record<ProductSubscriptionId, string>> = {
  'chain-indexers': 'Block Explorers and Indexers',
  dependencies: 'Dependencies and Third-Party Integrations',
  'external-services': 'Other Apps and Services',
  'lightning-protocol': 'Lightning Protocol',
  mining: 'Mining and Pools',
  'platform-security': 'Platform Security',
  swaps: 'Swap Services',
};

export function productSubscriptionLabel(id: ProductSubscriptionId, locale: 'ru' | 'en'): string {
  return (locale === 'en' ? englishTopicNames[id] : undefined) ?? catalogue[id].name;
}

export function productRssPath(id: ProductSubscriptionId, locale: 'ru' | 'en'): string {
  return `${locale === 'en' ? '/en' : ''}/rss/${id}.xml`;
}
