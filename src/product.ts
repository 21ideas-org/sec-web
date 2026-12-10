// Display names for the free-string `product` and `vendor` fields.
//
// Incident content is immutable, so spellings are normalized here, at the reader:
// one explicit, reviewable alias table, matched case- and whitespace-insensitively.
// Only true duplicates are merged (case variants, "<brand> hardware wallet" = brand).
// Distinct sub-products keep their own name with corrected brand casing.
// Unknown values pass through unchanged: package names in malware warnings
// (including deliberate typosquats) must be shown exactly as published.

const PRODUCT_ALIASES = new Map<string, string>([
  ['alby hub', 'Alby Hub'],
  ['aqua wallet', 'Aqua Wallet'],
  ['bisq', 'Bisq'],
  ['bisq 2', 'Bisq 2'],
  ['bisq2', 'Bisq 2'],
  ['bitbox newsletter', 'BitBox newsletter'],
  ['bitbox newsletter provider', 'BitBox newsletter provider'],
  ['bitbox02', 'BitBox02'],
  ['bitcoin core', 'Bitcoin Core'],
  ['bitcoin knots', 'Bitcoin Knots'],
  ['blink mobile', 'Blink mobile wallet'],
  ['blink mobile wallet', 'Blink mobile wallet'],
  ['blink wallet', 'Blink Wallet'],
  ['blitz wallet', 'Blitz Wallet'],
  ['blockstream', 'Blockstream'],
  ['blockstream gdk', 'Blockstream GDK'],
  ['bluewallet', 'BlueWallet'],
  ['bolt11', 'BOLT11'],
  ['btcpay server', 'BTCPay Server'],
  ['btcpay server docker', 'BTCPay Server Docker'],
  ['btcpay server woocommerce deployment', 'BTCPay Server WooCommerce deployment'],
  ['casa', 'Casa'],
  ['coinos', 'Coinos'],
  ['coldcard', 'Coldcard'],
  ['coldcard firmware', 'Coldcard firmware'],
  ['core lightning', 'Core Lightning'],
  ['eclair', 'Eclair'],
  ['electrum', 'Electrum'],
  ['elements', 'Elements'],
  ['elements / liquid network', 'Elements / Liquid Network'],
  ['elements range proof', 'Elements range proof'],
  ['envoy', 'Envoy'],
  ['galoy/blink stack', 'Galoy/Blink stack'],
  ['gdk', 'Blockstream GDK'],
  ['ios', 'iOS'],
  ['keystone', 'Keystone'],
  ['keystone device authentication', 'Keystone device authentication'],
  ['keystone device authentication key', 'Keystone device authentication key'],
  ['keystone hardware wallet', 'Keystone'],
  ['keystone website', 'Keystone website'],
  ['ldk', 'LDK'],
  ['ledger', 'Ledger'],
  ['ledger hardware wallet', 'Ledger'],
  ['ledger signer', 'Ledger'],
  ['liana', 'Liana'],
  ['liana wallet', 'Liana'],
  ['liquid network', 'Liquid Network'],
  ['liquid network (elements)', 'Liquid Network'],
  ['liquid sidechain', 'Liquid Network'],
  ['lnbits', 'LNbits'],
  ['lnd', 'LND'],
  ['lnd, btcd, tapd, litd', 'LND, btcd, tapd, litd'],
  ['mynode', 'myNode'],
  ['passport', 'Passport'],
  ['passport hardware wallet', 'Passport'],
  ['robosats', 'RoboSats'],
  ['seedsigner', 'SeedSigner'],
  ['sparrow wallet', 'Sparrow Wallet'],
  ['specter desktop', 'Specter Desktop'],
  ['specter-diy firmware', 'Specter-DIY firmware'],
  ['stacker news', 'Stacker News'],
  ['startos', 'StartOS'],
  ['startwrt', 'StartWRT'],
  ['strike', 'Strike'],
  ['tangem', 'Tangem'],
  ['trezor', 'Trezor'],
  ['trezor hardware wallet', 'Trezor'],
  ['trezor suite', 'Trezor Suite'],
  ['wasabi wallet', 'Wasabi Wallet'],
  ['zeus', 'ZEUS'],
]);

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
  return label(product, PRODUCT_ALIASES);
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
  const known = PRODUCT_ALIASES.has(key(product)) || VENDOR_ALIASES.has(key(vendor));
  return known && key(productName) === key(vendorName) ? productName : `${productName} · ${vendorName}`;
}
