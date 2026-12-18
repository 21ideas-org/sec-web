import catalogue from './data/product-subscriptions.json' with { type: 'json' };
import editorial from './data/incident-product-ids.json' with { type: 'json' };

export type ProductSubscriptionId = keyof typeof catalogue;

export const productSubscriptionIds: readonly ProductSubscriptionId[] =
  Object.keys(catalogue) as ProductSubscriptionId[];

// Topics have translated names and are never inferred from words in a component name.
const englishTopicNames: Partial<Record<ProductSubscriptionId, string>> = {
  'chain-indexers': 'Block Explorers and Indexers',
  dependencies: 'Dependencies and Third-Party Integrations',
  'external-services': 'Other Apps and Services',
  'lightning-protocol': 'Lightning Protocol',
  mining: 'Mining and Pools',
  'platform-security': 'Platform Security',
  swaps: 'Swap Services',
};

const byPublication = new Map(Object.entries(editorial));
const byProduct = new Map<string, string[]>([
  ['lnd, btcd, tapd, litd', ['lnd', 'btcd']],
]);
const families = new Map<string, string[]>();
const topicAliases = new Map<string, string[]>();

function normalized(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

// Pad whole words so a substring of a longer name cannot select a subscription.
function words(value: string): string {
  return ' ' + value.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() + ' ';
}

for (const id of productSubscriptionIds) {
  const { name, aliases } = catalogue[id];
  const ids = id === 'bitaxe' ? ['bitaxe', 'mining'] : [id];
  for (const spelling of [id, name, ...aliases]) byProduct.set(normalized(spelling), ids);
  if (Object.hasOwn(englishTopicNames, id)) {
    for (const alias of aliases) topicAliases.set(words(alias), ids);
    continue;
  }
  families.set(words(name), ids);
  // Short names such as BTCPay and ESP-Miner also identify a family. Repository
  // paths and descriptive aliases are only valid as exact matches.
  for (const alias of aliases) {
    if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(alias)) families.set(words(alias), ids);
  }
}

// A more specific alias can contain a product name (electrum-client, Blockstream electrs).
// Both lookups use the same word boundaries. Only letters, marks, digits and spaces
// from the static catalogue enter this pattern.
const familyNames = [...families.keys()];
const overlappingAliases = new Map([...topicAliases].filter(([alias]) =>
  familyNames.some(name => alias.includes(name))));
const alternatives = [...overlappingAliases.keys()]
  .map(alias => alias.trim())
  .sort((a, b) => b.length - a.length)
  .join('|');
const embeddedAlias = new RegExp(`(?<= )(?:${alternatives})(?= )`, 'gu');

/** A reviewed [] is final. Updates have their own slug and may address different subscribers. */
export function publicationProductIds(slug: string, product?: string): readonly string[] {
  const reviewed = byPublication.get(slug);
  if (reviewed !== undefined) return reviewed;

  // The publisher's GHSA malware slug identifies the topic even if a package mimics a wallet.
  if (/^ghsa-malware-\d{4}-\d{2}-\d{2}-security-alert(?:-upd(?:[2-9]|[1-9]\d+)?)?$/.test(slug)) {
    return ['dependencies'];
  }

  const key = normalized(product ?? '');
  const assigned = byProduct.get(key);
  if (assigned !== undefined) return assigned;

  const unversioned = words(key.replace(/[@ -]v?\d+(?:\.\d+)*(?:[-+][a-z0-9.-]+)?$/, ''));
  const topic = overlappingAliases.get(unversioned);
  if (topic) return topic;

  // Unknown package labels can impersonate a product.
  if (!key || /@|\b(?:npm|pypi|crates|rubygems|package|gem)\b|\(go\)/u.test(key)) return [];
  const component = words(key).replace(embeddedAlias, '|');
  const matches = new Set<string>();
  for (const [name, ids] of families) {
    if (!component.includes(name)) continue;
    for (const id of ids) matches.add(id);
  }
  return [...matches];
}

export function productSubscriptionLabel(id: ProductSubscriptionId, locale: 'ru' | 'en'): string {
  return (locale === 'en' ? englishTopicNames[id] : undefined) ?? catalogue[id].name;
}

export function productRssPath(id: ProductSubscriptionId, locale: 'ru' | 'en'): string {
  return `${locale === 'en' ? '/en' : ''}/rss/${id}.xml`;
}
