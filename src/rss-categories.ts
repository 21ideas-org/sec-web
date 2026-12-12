import { rssAudienceLabels } from './audience.ts';
import { productLabel, vendorLabel } from './product.ts';
import { displayUrgency, type StatusPresentationInput } from './status.ts';

type CategoryInput = StatusPresentationInput & {
  audience: string[];
  product?: string;
  vendor?: string;
};

export function rssCategories(data: CategoryInput, locale: 'ru' | 'en', productIds: readonly string[]): string[] {
  const categories = [...displayUrgency(data, locale), ...rssAudienceLabels(data.audience, locale)];
  const product = productLabel(data.product);
  const vendor = vendorLabel(data.vendor);
  if (product) categories.push('product:' + product);
  if (vendor) categories.push('vendor:' + vendor);
  for (const id of productIds) categories.push('product-id:' + id);
  return categories;
}
