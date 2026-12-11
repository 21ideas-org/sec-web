// Display names for the free-string `product` and `vendor` fields.
//
// Incident content is immutable, so spellings are normalized here, at the reader:
// one explicit, reviewable alias table, matched case- and whitespace-insensitively.
// Only true duplicates are merged (case variants, "<brand> hardware wallet" = brand).
// Distinct sub-products keep their own name with corrected brand casing.
// Unknown values pass through unchanged: package names in malware warnings
// (including deliberate typosquats) must be shown exactly as published.

// IDs are public literals. A null ID marks a reviewed display-only composite.
const PRODUCTS: [id: string | null, label: string, ...aliases: string[]][] = [
  ['alby-hub', 'Alby Hub'],
  ['aqua-wallet', 'Aqua Wallet'],
  ['bisq', 'Bisq'],
  ['bisq-2', 'Bisq 2', 'bisq2'],
  ['bitbox-newsletter', 'BitBox newsletter'],
  ['bitbox-newsletter-provider', 'BitBox newsletter provider'],
  ['bitbox02', 'BitBox02'],
  ['bitcoin-core', 'Bitcoin Core'],
  ['bitcoin-knots', 'Bitcoin Knots'],
  ['blink-mobile-wallet', 'Blink mobile wallet', 'blink mobile'],
  ['blink-wallet', 'Blink Wallet'],
  ['blitz-wallet', 'Blitz Wallet'],
  ['blockstream', 'Blockstream'],
  ['blockstream-gdk', 'Blockstream GDK', 'gdk'],
  ['bluewallet', 'BlueWallet'],
  ['bolt11', 'BOLT11'],
  ['btcpay-server', 'BTCPay Server'],
  ['btcpay-server-docker', 'BTCPay Server Docker'],
  ['btcpay-server-woocommerce-deployment', 'BTCPay Server WooCommerce deployment'],
  ['casa', 'Casa'],
  ['coinos', 'Coinos'],
  ['coldcard', 'Coldcard'],
  ['coldcard-firmware', 'Coldcard firmware'],
  ['core-lightning', 'Core Lightning'],
  ['eclair', 'Eclair'],
  ['electrum', 'Electrum'],
  ['elements', 'Elements'],
  [null, 'Elements / Liquid Network'],
  ['elements-range-proof', 'Elements range proof'],
  ['envoy', 'Envoy'],
  [null, 'Galoy/Blink stack'],
  ['ios', 'iOS'],
  ['keystone', 'Keystone', 'keystone hardware wallet'],
  ['keystone-device-authentication', 'Keystone device authentication'],
  ['keystone-device-authentication-key', 'Keystone device authentication key'],
  ['keystone-website', 'Keystone website'],
  ['ldk', 'LDK'],
  ['ledger', 'Ledger', 'ledger hardware wallet', 'ledger signer'],
  ['liana', 'Liana', 'liana wallet'],
  ['liquid-network', 'Liquid Network', 'liquid network (elements)', 'liquid sidechain'],
  ['lnbits', 'LNbits'],
  ['lnd', 'LND'],
  [null, 'LND, btcd, tapd, litd'],
  ['mynode', 'myNode'],
  ['passport', 'Passport', 'passport hardware wallet'],
  ['robosats', 'RoboSats'],
  ['seedsigner', 'SeedSigner'],
  ['sparrow-wallet', 'Sparrow Wallet'],
  ['specter-desktop', 'Specter Desktop'],
  ['specter-diy-firmware', 'Specter-DIY firmware'],
  ['stacker-news', 'Stacker News'],
  ['startos', 'StartOS'],
  ['startwrt', 'StartWRT'],
  ['strike', 'Strike'],
  ['tangem', 'Tangem'],
  ['trezor', 'Trezor', 'trezor hardware wallet'],
  ['trezor-suite', 'Trezor Suite'],
  ['wasabi-wallet', 'Wasabi Wallet'],
  ['zeus', 'ZEUS'],
];

const productByAlias = new Map<string, { id: string | null; label: string }>();
for (const [id, label, ...aliases] of PRODUCTS) {
  for (const alias of [label, ...aliases]) productByAlias.set(key(alias), { id, label });
}

const VENDOR_ALIASES = new Map<string, string>([
  ['core lightning (cln)', 'Core Lightning'],
  ['start9 / startos', 'Start9'],
]);

function key(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function label(value: string | undefined, aliases: Map<string, string>): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (trimmed === '') return undefined;
  return aliases.get(key(trimmed)) ?? trimmed;
}

/** Display name for `product`; unknown values are returned trimmed but otherwise unchanged. */
export function productLabel(product: string | undefined): string | undefined {
  return productByAlias.get(key(product ?? ''))?.label ?? (product?.trim() || undefined);
}

/** Stable subscription identity for a registered product. */
export function productId(product?: string): string | undefined {
  return productByAlias.get(key(product ?? ''))?.id ?? undefined;
}

/** Display name for `vendor`; unknown values are returned trimmed but otherwise unchanged. */
export function vendorLabel(vendor: string | undefined): string | undefined {
  return label(vendor, VENDOR_ALIASES);
}

/** "product · vendor" line; the vendor is omitted when it names the same thing as the product. */
export function productSubject(product = '', vendor = ''): string {
  const productName = productLabel(product);
  const vendorName = vendorLabel(vendor);
  if (!productName || !vendorName) return productName ?? vendorName ?? '';
  if (productName === vendorName) return productName;

  // Only a reviewed alias justifies ignoring case or internal spacing across fields.
  const known = productByAlias.has(key(product)) || VENDOR_ALIASES.has(key(vendor));
  return known && key(productName) === key(vendorName) ? productName : `${productName} · ${vendorName}`;
}
