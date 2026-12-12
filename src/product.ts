// Display names for the free-string `product` and `vendor` fields.
//
// Incident content is immutable, so spellings are normalized here, at the reader:
// one explicit, reviewable alias table, matched case- and whitespace-insensitively.
// Only true duplicates are merged (case variants, "<brand> hardware wallet" = brand).
// Distinct sub-products keep their own name with corrected brand casing.
// Unknown values pass through unchanged: package names in malware warnings
// (including deliberate typosquats) must be shown exactly as published.

const PRODUCTS: [label: string, ...aliases: string[]][] = [
  ['Alby Hub'],
  ['Android'],
  ['Aqua Wallet'],
  ['Bisq'],
  ['Bisq 2', 'bisq2'],
  ['BitBox newsletter'],
  ['BitBox newsletter provider'],
  ['BitBox02'],
  ['BitBox02 firmware'],
  ['BitBoxApp'],
  ['Bitcoin Core'],
  ['Bitcoin Knots'],
  ['Blink mobile wallet', 'blink mobile'],
  ['Blink Wallet'],
  ['Blitz Wallet'],
  ['Blockstream'],
  ['Blockstream GDK', 'gdk'],
  ['Blockstream Green'],
  ['BlueWallet'],
  ['BOLT11'],
  ['BTCPay Server'],
  ['BTCPay Server Docker'],
  ['BTCPay Server WooCommerce deployment'],
  ['Casa'],
  ['Cashu Nutshell'],
  ['Coinos'],
  ['Coinos server'],
  ['Coinos UI'],
  ['Coldcard'],
  ['Coldcard firmware'],
  ['Core Lightning'],
  ['Eclair'],
  ['Electrum'],
  ['Elements'],
  ['Elements / Liquid Network'],
  ['Elements range proof'],
  ['Envoy'],
  ['Galoy/Blink stack'],
  ['iOS'],
  ['Jade firmware'],
  ['Keystone', 'keystone hardware wallet'],
  ['Keystone device authentication'],
  ['Keystone device authentication key'],
  ['Keystone Nexus App'],
  ['Keystone website'],
  ['LDK'],
  ['Ledger', 'ledger hardware wallet', 'ledger signer'],
  ['Ledger Bitcoin app'],
  ['Liana', 'liana wallet'],
  ['Liquid Network', 'liquid network (elements)', 'liquid sidechain'],
  ['LNbits'],
  ['LNbits Paywall extension'],
  ['LND'],
  ['LND, btcd, tapd, litd'],
  ['myNode', 'mynode os'],
  ['Passport', 'passport hardware wallet'],
  ['Passport Core firmware'],
  ['Passport Prime Legacy Mode'],
  ['RoboSats'],
  ['RoboSats Android app'],
  ['SeedSigner'],
  ['Sparrow Wallet'],
  ['Specter Desktop'],
  ['Specter-DIY firmware'],
  ['Stacker News'],
  ['start-cli'],
  ['start-registry'],
  ['StartTunnel'],
  ['StartOS'],
  ['StartWRT'],
  ['Stratum V1'],
  ['Strike'],
  ['Tangem'],
  ['Trezor', 'trezor hardware wallet'],
  ['Trezor Safe 5'],
  ['Trezor Suite'],
  ['Wasabi Wallet'],
  ['ZEUS'],
];

const productByAlias = new Map<string, string>();
for (const [label, ...aliases] of PRODUCTS) {
  for (const alias of [label, ...aliases]) productByAlias.set(key(alias), label);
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
  return productByAlias.get(key(product ?? '')) ?? (product?.trim() || undefined);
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
