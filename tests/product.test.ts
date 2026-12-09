import assert from 'node:assert/strict';
import test from 'node:test';

import { productLabel, productSubject, vendorLabel } from '../src/product.ts';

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
  assert.equal(productLabel('keystone hardware wallet'), 'Keystone');
  assert.equal(productLabel('passport hardware wallet'), 'Passport');
});

test('distinct sub-products stay distinct, only casing is corrected', () => {
  assert.equal(productLabel('btcpay server docker'), 'BTCPay Server Docker');
  assert.equal(productLabel('coldcard firmware'), 'Coldcard firmware');
  assert.equal(productLabel('ledger signer'), 'Ledger signer');
  assert.equal(productLabel('elements range proof'), 'Elements range proof');
});

test('Liquid spellings share one label', () => {
  assert.equal(productLabel('liquid network'), 'Liquid Network');
  assert.equal(productLabel('liquid network (elements)'), 'Liquid Network');
  assert.equal(productLabel('liquid sidechain'), 'Liquid Network');
});

test('unknown values, package names and typosquats pass through unchanged', () => {
  for (const raw of [
    'bitciin rubygems package',
    'bitcion rubygems package',
    '@quantixfinance/supabase (npm)',
    'seed-phrase-validator (rubygems)',
    'start-cli',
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
  assert.equal(productSubject('startos', 'Start9 / StartOS'), 'StartOS · Start9');
  assert.equal(productSubject('btcpay server', 'GitHub Advisory Database'), 'BTCPay Server · GitHub Advisory Database');
  assert.equal(productSubject(undefined, 'Bisq'), 'Bisq');
  assert.equal(productSubject('bisq', undefined), 'Bisq');
  assert.equal(productSubject(undefined, undefined), '');
});
