// Display names for the free-string `product` and `vendor` fields.
//
// Incident content is immutable, so spellings are normalized here, at the reader:
// one explicit, reviewable alias table, matched case- and whitespace-insensitively.
// Only true duplicates are merged (case variants, "<brand> hardware wallet" = brand).
// Distinct sub-products keep their own name with corrected brand casing.
// Unknown values pass through unchanged: package names in malware warnings
// (including deliberate typosquats) must be shown exactly as published.

const PRODUCT_ALIASES = new Map<string, string>([
  ['aqua wallet', 'Aqua Wallet'],
  ['bisq', 'Bisq'],
  ['bisq 2', 'Bisq 2'],
  ['bitbox newsletter', 'BitBox newsletter'],
  ['bitbox newsletter provider', 'BitBox newsletter provider'],
  ['bitbox02', 'BitBox02'],
  ['bitcoin core', 'Bitcoin Core'],
  ['bitcoin knots', 'Bitcoin Knots'],
  ['blink wallet', 'Blink Wallet'],
  ['bolt11', 'BOLT11'],
  ['btcpay server', 'BTCPay Server'],
  ['btcpay server docker', 'BTCPay Server Docker'],
  ['btcpay server woocommerce deployment', 'BTCPay Server WooCommerce deployment'],
  ['casa', 'Casa'],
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
  ['ios', 'iOS'],
  ['keystone device authentication', 'Keystone device authentication'],
  ['keystone device authentication key', 'Keystone device authentication key'],
  ['keystone hardware wallet', 'Keystone'],
  ['keystone website', 'Keystone website'],
  ['ldk', 'LDK'],
  ['ledger', 'Ledger'],
  ['ledger hardware wallet', 'Ledger'],
  ['ledger signer', 'Ledger signer'],
  ['liana wallet', 'Liana Wallet'],
  ['liquid network', 'Liquid Network'],
  ['liquid network (elements)', 'Liquid Network'],
  ['liquid sidechain', 'Liquid Network'],
  ['lnd', 'LND'],
  ['lnd, btcd, tapd, litd', 'LND, btcd, tapd, litd'],
  ['mynode', 'myNode'],
  ['passport hardware wallet', 'Passport'],
  ['robosats', 'RoboSats'],
  ['sparrow wallet', 'Sparrow Wallet'],
  ['specter desktop', 'Specter Desktop'],
  ['specter-diy firmware', 'Specter-DIY firmware'],
  ['stacker news', 'Stacker News'],
  ['startos', 'StartOS'],
  ['startwrt', 'StartWRT'],
  ['strike', 'Strike'],
  ['tangem', 'Tangem'],
  ['trezor', 'Trezor'],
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
export function productSubject(product: string | undefined, vendor: string | undefined): string {
  const p = productLabel(product);
  const v = vendorLabel(vendor);
  return [p, v && (!p || key(v) !== key(p)) ? v : undefined].filter(Boolean).join(' · ');
}
