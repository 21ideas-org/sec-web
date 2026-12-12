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
