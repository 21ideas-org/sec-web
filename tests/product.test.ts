import assert from 'node:assert/strict';
import test from 'node:test';

import { productId, productLabel, productSubject, vendorLabel } from '../src/product.ts';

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

test('subscription IDs are explicit and shared only by reviewed aliases', () => {
  for (const [input, expected] of [
    ['  TrEzOr  hardware wallet', 'trezor'], ['trezor suite', 'trezor-suite'],
    ['btcpay server', 'btcpay-server'], ['BTCPay Server Docker', 'btcpay-server-docker'],
    ['Core Lightning', 'core-lightning'], ['startos', 'startos'], ['lnbits', 'lnbits'],
    ['liquid sidechain', 'liquid-network'], ['elements', 'elements'],
  ]) assert.equal(productId(input), expected);
  for (const unknown of [undefined, '  ', 'Elements / Liquid Network', 'lnd, btcd, tapd, litd', 'bitciin', 'bitcion']) {
    assert.equal(productId(unknown), undefined);
  }
});

test('product subscriptions include the reviewed components and myNode OS alias', () => {
  for (const [raw, id, label] of [
    ['android', 'android', 'Android'],
    ['bitbox02 firmware', 'bitbox02-firmware', 'BitBox02 firmware'],
    ['bitboxapp', 'bitboxapp', 'BitBoxApp'],
    ['blockstream green', 'blockstream-green', 'Blockstream Green'],
    ['cashu nutshell', 'cashu-nutshell', 'Cashu Nutshell'],
    ['coinos server', 'coinos-server', 'Coinos server'],
    ['coinos ui', 'coinos-ui', 'Coinos UI'],
    ['jade firmware', 'jade-firmware', 'Jade firmware'],
    ['keystone nexus app', 'keystone-nexus-app', 'Keystone Nexus App'],
    ['ledger bitcoin app', 'ledger-bitcoin-app', 'Ledger Bitcoin app'],
    ['lnbits paywall extension', 'lnbits-paywall-extension', 'LNbits Paywall extension'],
    ['passport core firmware', 'passport-core-firmware', 'Passport Core firmware'],
    ['passport prime legacy mode', 'passport-prime-legacy-mode', 'Passport Prime Legacy Mode'],
    ['robosats android app', 'robosats-android-app', 'RoboSats Android app'],
    ['start-cli', 'start-cli', 'start-cli'],
    ['start-registry', 'start-registry', 'start-registry'],
    ['starttunnel', 'start-tunnel', 'StartTunnel'],
    ['stratum v1', 'stratum-v1', 'Stratum V1'],
    ['trezor safe 5', 'trezor-safe-5', 'Trezor Safe 5'],
    ['myNode OS', 'mynode', 'myNode'],
  ]) {
    assert.equal(productId(raw), id, raw);
    assert.equal(productLabel(raw), label, raw);
  }
});
