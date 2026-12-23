import assert from 'node:assert/strict';
import test from 'node:test';

import { productLabel, productSubject, vendorLabel } from '../src/product.ts';

import { publicationProductIds } from '../src/product-subscriptions.ts';
import catalogue from '../src/data/product-subscriptions.json' with { type: 'json' };
import assignments from '../src/data/incident-product-ids.json' with { type: 'json' };

test('case and whitespace variants of the same product share one label', () => {
  assert.equal(productLabel('core lightning'), 'Core Lightning');
  assert.equal(productLabel('Core Lightning'), 'Core Lightning');
  assert.equal(productLabel('btcpay server'), 'BTCPay Server');
  assert.equal(productLabel('BTCPay Server'), 'BTCPay Server');
  assert.equal(productLabel('trezor'), 'Trezor');
  assert.equal(productLabel('  Trezor '), 'Trezor');
  assert.equal(productLabel('aqua wallet'), 'Aqua Wallet');
  assert.equal(productLabel('mynode'), 'myNode');
});

test('brand hardware-wallet spellings merge into the brand', () => {
  assert.equal(productLabel('ledger hardware wallet'), 'Ledger');
  assert.equal(productLabel('Ledger'), 'Ledger');
  assert.equal(productLabel('ledger signer'), 'Ledger');
  assert.equal(productLabel('keystone hardware wallet'), 'Keystone');
  assert.equal(productLabel('keystone'), 'Keystone');
  assert.equal(productLabel('passport hardware wallet'), 'Passport');
  assert.equal(productLabel('passport'), 'Passport');
  assert.equal(productLabel('trezor hardware wallet'), 'Trezor');
});

test('distinct sub-products stay distinct, only casing is corrected', () => {
  assert.equal(productLabel('btcpay server docker'), 'BTCPay Server Docker');
  assert.equal(productLabel('coldcard firmware'), 'Coldcard firmware');
  assert.equal(productLabel('elements range proof'), 'Elements range proof');
  assert.equal(productLabel('trezor suite'), 'Trezor Suite');
});

test('reviewed names for the same software share a display label', () => {
  for (const [first, second, expected] of [
    ['bisq2', 'bisq 2', 'Bisq 2'],
    ['liana', 'liana wallet', 'Liana'],
    ['gdk', 'blockstream gdk', 'Blockstream GDK'],
    ['blink mobile', 'blink mobile wallet', 'Blink mobile wallet'],
  ]) {
    assert.equal(productLabel(first), expected);
    assert.equal(productLabel(second), expected);
  }
  assert.equal(productLabel('bisq'), 'Bisq');
  assert.equal(productLabel('blink wallet'), 'Blink Wallet');
});

test('reviewed brand names appear once when the vendor repeats the product', () => {
  for (const [raw, vendor, expected] of [
    ['alby hub', 'Alby Hub', 'Alby Hub'],
    ['blitz wallet', 'Blitz Wallet', 'Blitz Wallet'],
    ['blockstream', 'Blockstream', 'Blockstream'],
    ['bluewallet', 'BlueWallet', 'BlueWallet'],
    ['coinos', 'Coinos', 'Coinos'],
    ['lnbits', 'LNBits', 'LNbits'],
    ['seedsigner', 'SeedSigner', 'SeedSigner'],
    ['wasabi wallet', 'Wasabi Wallet', 'Wasabi Wallet'],
    ['zeus', 'Zeus', 'ZEUS'],
  ]) {
    assert.equal(productSubject(raw, vendor), expected);
  }
  assert.equal(productSubject('lnbits', 'Umbrel'), 'LNbits · Umbrel');
});

test('Liquid Network aliases share a label while Elements and the combined label stay distinct', () => {
  assert.equal(productLabel('liquid network'), 'Liquid Network');
  assert.equal(productLabel('liquid sidechain'), 'Liquid Network');
  assert.equal(productLabel('liquid network (elements)'), 'Liquid Network');
  assert.equal(productLabel('elements'), 'Elements');
  assert.equal(productLabel('elements / liquid network'), 'Elements / Liquid Network');
});

test('unknown values, package names and typosquats pass through unchanged', () => {
  for (const raw of [
    'bitciin rubygems package',
    'bitcion rubygems package',
    '@quantixfinance/supabase (npm)',
    'seed-phrase-validator (rubygems)',
    'brumdler rubygems package',
    'some future product',
  ]) {
    assert.equal(productLabel(raw), raw);
  }
});

test('missing or blank values stay missing', () => {
  assert.equal(productLabel(undefined), undefined);
  assert.equal(productLabel('   '), undefined);
  assert.equal(vendorLabel(undefined), undefined);
});

test('vendor duplicates share one label, other vendors are unchanged', () => {
  assert.equal(vendorLabel('Core Lightning (CLN)'), 'Core Lightning');
  assert.equal(vendorLabel('Start9 / StartOS'), 'Start9');
  assert.equal(vendorLabel('Trezor / SatoshiLabs'), 'Trezor / SatoshiLabs');
  assert.equal(vendorLabel('GitHub Advisory Database'), 'GitHub Advisory Database');
});

test('subject line omits a vendor that names the same thing as the product', () => {
  assert.equal(productSubject('core lightning', 'Core Lightning (CLN)'), 'Core Lightning');
  assert.equal(productSubject('Core Lightning', 'Core Lightning'), 'Core Lightning');
  assert.equal(productSubject('ledger hardware wallet', 'LEDGER'), 'Ledger');
  assert.equal(productSubject('start9', 'Start9 / StartOS'), 'start9');
  assert.equal(productSubject('startos', 'Start9 / StartOS'), 'StartOS · Start9');
  assert.equal(productSubject('btcpay server', 'GitHub Advisory Database'), 'BTCPay Server · GitHub Advisory Database');
  assert.equal(productSubject(undefined, 'Bisq'), 'Bisq');
  assert.equal(productSubject('bisq', undefined), 'Bisq');
  assert.equal(productSubject(undefined, undefined), '');
});

test('unknown product and vendor labels must match exactly to share a subject', () => {
  assert.equal(productSubject('example-cli', 'Example-CLI'), 'example-cli · Example-CLI');
  assert.equal(productSubject('Example  Labs', 'Example Labs'), 'Example  Labs · Example Labs');
  assert.equal(productSubject('example-cli', 'example-cli'), 'example-cli');
});

test('direct subscription aliases work for new slugs independently of reviewed history', () => {
  for (const [input, expected] of [
    ['  TrEzOr  hardware wallet', ['trezor']], ['trezor suite', ['trezor']],
    ['btcpay server', ['btcpay-server']], ['BTCPay Server Docker', ['btcpay-server']],
    ['Core Lightning', ['core-lightning']], ['startos', ['start9']], ['lnbits', ['lnbits']],
    ['liquid sidechain', ['liquid-network']], ['Elements / Liquid Network', ['liquid-network']],
    ['lnd, btcd, tapd, litd', ['lnd', 'btcd']], ['Bitaxe', ['bitaxe', 'mining']],
    ['ESP-Miner', ['bitaxe', 'mining']], ['Braiins Pool', ['mining']], ['BOLT 12', ['lightning-protocol']],
    ['BOLT 11', ['lightning-protocol']], ['bolt11 (npm)', ['dependencies']], ['bolt11', []],
    ['Ledger Live', ['ledger']], ['breez/spark-sdk', ['breez']], ['Breez Spark SDK', ['breez']],
    ['Boltz', ['swaps']], ['Bitcoin Knots', []], ['Stacker News', []], ['Casa', ['casa']], ['Casa Wallet', ['casa']], ['Casa Multisig', ['casa']],
  ] as const) assert.deepEqual(publicationProductIds('', input), expected);
  for (const unknown of [undefined, '  ', 'bitciin', 'bitcion']) assert.deepEqual(publicationProductIds('', unknown), []);
});

test('component names identify product families without new aliases or a reviewed slug', () => {
  for (const [product, ids] of [
    ['coinos-server', ['coinos']],
    ['coinos mint', ['coinos']],
    ['Casa subscription service', ['casa']],
    ['ledger taproot signing', ['ledger']],
    ['  (LEDGER)  Taproot signing', ['ledger']],
    ['Coinos (coinos-server)', ['coinos']],
    ['Ledger / Liana', ['ledger', 'liana']],
    ['Bitcoin-Core (bitcoind)', ['bitcoin-core']],
    ['ESP-Miner firmware', ['bitaxe', 'mining']],
    ['BTCPay (Docker)', ['btcpay-server']],
    ['Passport Prime firmware', ['foundation']],
    ['Bitaxe (ESP-Miner)', ['bitaxe', 'mining']],
  ] as const) assert.deepEqual(publicationProductIds('', product), ids, product);
});

test('versioned packages and indexers keep their own subscription, not the embedded brand', () => {
  for (const [product, id] of [
    ['electrum-client@0.24.1', 'dependencies'],
    ['electrum-client v0.24', 'dependencies'],
    ['bitcoin-core/secp256k1 v0.1.1', 'dependencies'],
    ['bitcoin-core / secp256k1 v0.1.1', 'dependencies'],
    ['Blockstream/electrs v0.24', 'chain-indexers'],
    ['Blockstream / electrs v0.24', 'chain-indexers'],
    ['Blockstream-electrs v0.24', 'chain-indexers'],
    ['(Blockstream Esplora)', 'chain-indexers'],
  ] as const) assert.deepEqual(publicationProductIds('', product), [id], product);
});

test('word matching respects exact, editorial and package boundaries', () => {
  assert.deepEqual(publicationProductIds('', 'Blockstream/electrs'), ['chain-indexers']);
  assert.deepEqual(publicationProductIds('', 'bitcoin-core/secp256k1'), ['dependencies']);
  assert.deepEqual(publicationProductIds('', 'Blockstream-electrs / Ledger'), ['ledger']);
  assert.ok(!publicationProductIds('', 'electrum-clientLedger').includes('ledger'));
  assert.deepEqual(publicationProductIds('casa-2026-09-09-security-alert', 'Casa'), ['trezor', 'bitbox']);
  assert.deepEqual(publicationProductIds('casa-2026-10-20-security-alert', 'Ledger'), ['ledger']);
  assert.deepEqual(publicationProductIds('bitcoin-knots-2026-10-28-security-alert', 'Bitcoin Core'), []);
  assert.deepEqual(publicationProductIds('liana-2026-12-14-security-alert', 'ledger taproot signing'), ['ledger', 'liana']);
  for (const product of ['ElectrumX server', 'LedgerLive', 'Ledger2', 'яLedger', 'Ledgerя',
    'bolt11', 'mining pools', 'ledger (npm)', '@ledger/bitcoin', 'ledger-wallet@1.2.3',
    'electrum-client (Rust)', 'bitcoin-core/secp256k1 library', 'Blockstream electrs server']) {
    assert.deepEqual(publicationProductIds('', product), [], product);
  }
});

test('catalogue aliases select one family and reviewed assignments contain valid distinct IDs', () => {
  const ids = Object.keys(catalogue);
  assert.equal(ids.length, 55);
  assert.ok(!ids.includes('bitcoin-knots'));
  for (const [id, { name, aliases }] of Object.entries(catalogue)) {
    assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    for (const value of [id, name, ...aliases]) {
      assert.deepEqual(publicationProductIds('', value), id === 'bitaxe' ? [id, 'mining'] : [id], value);
    }
  }
  for (const [slug, values] of Object.entries(assignments)) {
    const unique = new Set<string>(values);
    assert.equal(unique.size, values.length, slug);
    assert.ok(values.every(id => ids.includes(id)), slug);
    assert.ok(!unique.has('bitaxe') || unique.has('mining'), slug);
  }
});

test('product subscriptions include the reviewed components and myNode OS alias', () => {
  for (const [raw, id, label] of [
    ['android', 'platform-security', 'Android'],
    ['bitbox02 firmware', 'bitbox', 'BitBox02 firmware'],
    ['bitboxapp', 'bitbox', 'BitBoxApp'],
    ['blockstream green', 'blockstream', 'Blockstream Green'],
    ['cashu nutshell', 'cashu-nutshell', 'Cashu Nutshell'],
    ['coinos server', 'coinos', 'Coinos server'],
    ['coinos ui', 'coinos', 'Coinos UI'],
    ['jade firmware', 'blockstream', 'Jade firmware'],
    ['keystone nexus app', 'keystone', 'Keystone Nexus App'],
    ['ledger bitcoin app', 'ledger', 'Ledger Bitcoin app'],
    ['lnbits paywall extension', 'lnbits', 'LNbits Paywall extension'],
    ['passport core firmware', 'foundation', 'Passport Core firmware'],
    ['passport prime legacy mode', 'foundation', 'Passport Prime Legacy Mode'],
    ['robosats android app', 'robosats', 'RoboSats Android app'],
    ['start-cli', 'start9', 'start-cli'],
    ['start-registry', 'start9', 'start-registry'],
    ['starttunnel', 'start9', 'StartTunnel'],
    ['stratum v1', 'mining', 'Stratum V1'],
    ['trezor safe 5', 'trezor', 'Trezor Safe 5'],
    ['myNode OS', 'mynode', 'myNode'],
  ]) {
    assert.deepEqual(publicationProductIds('', raw), [id], raw);
    assert.equal(productLabel(raw), label, raw);
  }
});

test('GHSA malware reports and their updates select dependencies for new package names', () => {
  for (const [slug, product] of [
    ['ghsa-malware-2026-12-18-security-alert', 'eth-account-utils'],
    ['ghsa-malware-2026-12-18-security-alert-upd', 'defi-signer-utils'],
    ['ghsa-malware-2026-12-18-security-alert-upd8', 'py-solana-wallet'],
  ]) {
    assert.deepEqual(publicationProductIds(slug, product), ['dependencies'], slug);
  }
});
