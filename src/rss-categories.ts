import { rssAudienceLabels } from './audience.ts';
import { productId, productLabel, vendorLabel } from './product.ts';
import { displayUrgency, type StatusPresentationInput } from './status.ts';

type CategoryInput = StatusPresentationInput & {
  audience: string[];
  product?: string;
  vendor?: string;
};

export function rssCategories(data: CategoryInput, locale: 'ru' | 'en'): string[] {
  const categories = [...displayUrgency(data, locale), ...rssAudienceLabels(data.audience, locale)];
  const product = productLabel(data.product);
  const vendor = vendorLabel(data.vendor);
  const id = productId(data.product);
  if (product) categories.push('product:' + product);
  if (vendor) categories.push('vendor:' + vendor);
  if (id) categories.push('product-id:' + id);
  return categories;
}
