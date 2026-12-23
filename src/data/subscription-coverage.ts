import type { ProductSubscriptionId } from '../product-subscriptions.ts';

export const subscriptionCoverage = {
  alby: {
    ru: 'Кошелёк Alby Go и нода Alby Hub.',
    en: 'Alby Go wallet and Alby Hub node.',
  },
  'aqua-wallet': {
    ru: 'Кошелёк AQUA для Биткоина и Liquid.',
    en: 'AQUA wallet for Bitcoin and Liquid.',
  },
  bisq: {
    ru: 'Приложения Bisq и Bisq 2 для P2P-обмена.',
    en: 'Bisq and Bisq 2 peer-to-peer trading apps.',
  },
  bitaxe: {
    ru: 'Майнеры Bitaxe и прошивка ESP-Miner.',
    en: 'Bitaxe miners and ESP-Miner firmware.',
  },
  bitbox: {
    ru: 'Устройство BitBox02, его прошивка, BitBoxApp и каналы связи BitBox.',
    en: 'BitBox02 device and firmware, BitBoxApp, and BitBox communications.',
  },
  'bitcoin-core': {
    ru: 'Реализация Биткоин-ноды Bitcoin Core, включая bitcoind.',
    en: 'Bitcoin Core node software, including bitcoind.',
  },
  bitkey: {
    ru: 'Устройство и приложение Bitkey Wallet.',
    en: 'Bitkey Wallet device and app.',
  },
  blink: {
    ru: 'Мобильный кошелёк Blink и его серверный стек Galoy.',
    en: 'Blink mobile wallet and its Galoy backend stack.',
  },
  'blitz-wallet': {
    ru: 'Мобильный кошелёк Blitz Wallet.',
    en: 'Blitz mobile wallet.',
  },
  'blixt-wallet': {
    ru: 'Мобильный Lightning-кошелёк Blixt.',
    en: 'Blixt mobile Lightning wallet.',
  },
  blockstream: {
    ru: 'Устройство Jade и его прошивка, кошелёк Green и библиотека GDK.',
    en: 'Jade device and firmware, Green wallet, and the GDK library.',
  },
  bluewallet: {
    ru: 'Мобильный биткоин-кошелёк BlueWallet.',
    en: 'BlueWallet mobile Bitcoin wallet.',
  },
  breez: {
    ru: 'Инструменты Breez для платежей, включая Breez SDK для Liquid и Spark.',
    en: 'Breez payment tooling, including the Liquid and Spark SDKs.',
  },
  btcd: {
    ru: 'Реализация Биткоин-ноды btcsuite/btcd на Go.',
    en: 'The Go Bitcoin node implementation btcsuite/btcd.',
  },
  'btcpay-server': {
    ru: 'Платёжный сервер BTCPay, включая развёртывание через Docker и интеграцию с WooCommerce.',
    en: 'BTCPay payment server, including Docker deployment and WooCommerce integration.',
  },
  'cashu-nutshell': {
    ru: 'Реализация Cashu Nutshell (cashubtc/nutshell).',
    en: 'The Cashu Nutshell implementation (cashubtc/nutshell).',
  },
  'chain-indexers': {
    ru: 'Обозреватели Mempool и Esplora, индексаторы electrs, ElectrumX и Fulcrum.',
    en: 'Mempool and Esplora explorers, and indexers such as electrs, ElectrumX and Fulcrum.',
  },
  casa: {
    ru: 'Сервис Casa, включая кошельки, мультисиг, хранилища, аккаунты и подписки.',
    en: 'The Casa service, including wallets, multisig, vaults, accounts and subscriptions.',
  },
  coinos: {
    ru: 'Кошелёк и сервер Coinos, включая Coinos Ark Server.',
    en: 'Coinos wallet and server, including Coinos Ark Server.',
  },
  coldcard: {
    ru: 'Устройства Coldcard и их прошивка.',
    en: 'Coldcard devices and firmware.',
  },
  'core-lightning': {
    ru: 'Реализация Lightning-ноды Core Lightning (CLN, ранее C-Lightning).',
    en: 'Core Lightning node software (CLN, formerly C-Lightning).',
  },
  dependencies: {
    ru: 'Сторонние библиотеки и интеграции, например bitcoinjs-lib, BDK и @scure/btc-signer.',
    en: 'Third-party libraries and integrations such as bitcoinjs-lib, BDK and @scure/btc-signer.',
  },
  eclair: {
    ru: 'Реализация Lightning-ноды Eclair от ACINQ.',
    en: 'ACINQ’s Eclair Lightning node software.',
  },
  electrum: {
    ru: 'Биткоин-кошелёк Electrum (spesmilo/electrum).',
    en: 'Electrum Bitcoin wallet (spesmilo/electrum).',
  },
  'external-services': {
    ru: 'Отдельные приложения и сервисы, например Amboss и Bitrefill.',
    en: 'Selected apps and services such as Amboss and Bitrefill.',
  },
  fedimint: {
    ru: 'Программное обеспечение федераций Fedimint.',
    en: 'Fedimint federation software.',
  },
  foundation: {
    ru: 'Устройства и прошивки Passport Core и Passport Prime, приложение Envoy.',
    en: 'Passport Core and Passport Prime devices and firmware, and the Envoy app.',
  },
  keystone: {
    ru: 'Устройства Keystone, прошивка, проверка подлинности и приложение Keystone Nexus.',
    en: 'Keystone devices, firmware, device authentication and the Keystone Nexus app.',
  },
  ldk: {
    ru: 'Библиотека Lightning Development Kit (rust-lightning).',
    en: 'The Lightning Development Kit library (rust-lightning).',
  },
  ledger: {
    ru: 'Устройства и прошивки Ledger, Ledger Live (Ledger Wallet), приложение Bitcoin, SDK и сайт Ledger.',
    en: 'Ledger devices and firmware, Ledger Live (Ledger Wallet), the Bitcoin app, SDK and Ledger’s website.',
  },
  liana: {
    ru: 'Биткоин-кошелёк Liana от Wizardsardine.',
    en: 'Wizardsardine’s Liana Bitcoin wallet.',
  },
  'lightning-protocol': {
    ru: 'Спецификации Lightning, включая инвойсы BOLT 11 и предложения BOLT 12.',
    en: 'Lightning specifications, including BOLT 11 invoices and BOLT 12 offers.',
  },
  'liquid-network': {
    ru: 'Сайдчейн Liquid и реализация Elements.',
    en: 'The Liquid sidechain and its Elements implementation.',
  },
  lnbits: {
    ru: 'Платформа Lightning-платежей LNbits и её расширения, например Paywall.',
    en: 'LNbits Lightning payment software and extensions such as Paywall.',
  },
  lnd: {
    ru: 'Реализация Lightning-ноды LND (lightningnetwork/lnd).',
    en: 'LND Lightning node software (lightningnetwork/lnd).',
  },
  minibits: {
    ru: 'Мобильный Cashu-кошелёк Minibits.',
    en: 'Minibits mobile Cashu wallet.',
  },
  mining: {
    ru: 'Майнеры, пулы и протоколы майнинга, включая Braiins OS, Braiins Pool, Stratum и Bitaxe.',
    en: 'Mining hardware, pools and protocols, including Braiins OS, Braiins Pool, Stratum and Bitaxe.',
  },
  muun: {
    ru: 'Кошелёк Muun и его библиотека libwallet.',
    en: 'Muun wallet and its libwallet library.',
  },
  mynode: {
    ru: 'ПО для домашней ноды myNode, включая myNode OS.',
    en: 'myNode home node software, including myNode OS.',
  },
  nunchuk: {
    ru: 'Биткоин-кошелёк Nunchuk, включая версию для Android и настольное приложение.',
    en: 'Nunchuk Bitcoin wallet, including Android and desktop apps.',
  },
  phoenix: {
    ru: 'Кошелёк Phoenix и Lightning-демон phoenixd.',
    en: 'Phoenix wallet and the phoenixd Lightning daemon.',
  },
  'platform-security': {
    ru: 'Риски для биткоин-пользователей на Android, iOS и macOS, например MacSync Stealer.',
    en: 'Platform risks for Bitcoin users on Android, iOS and macOS, such as MacSync Stealer.',
  },
  raspiblitz: {
    ru: 'ПО для домашней Биткоин- и Lightning-ноды RaspiBlitz.',
    en: 'RaspiBlitz home Bitcoin and Lightning node software.',
  },
  robosats: {
    ru: 'P2P-площадка RoboSats, включая Android-приложение.',
    en: 'RoboSats peer-to-peer exchange, including its Android app.',
  },
  seedsigner: {
    ru: 'Устройство для подписи транзакций SeedSigner и его прошивка.',
    en: 'SeedSigner signing device and firmware.',
  },
  'sparrow-wallet': {
    ru: 'Настольный биткоин-кошелёк Sparrow.',
    en: 'Sparrow desktop Bitcoin wallet.',
  },
  specter: {
    ru: 'Кошелёк Specter Desktop, устройство Specter-DIY и его прошивка.',
    en: 'Specter Desktop wallet and the Specter-DIY signing device and firmware.',
  },
  start9: {
    ru: 'Платформа StartOS, каталог приложений и инструменты Start9, включая start-cli.',
    en: 'StartOS, its app registry and Start9 tooling such as start-cli.',
  },
  strike: {
    ru: 'Платёжное приложение и сервис Strike.',
    en: 'Strike payment app and service.',
  },
  swaps: {
    ru: 'Сервисы и инструменты обмена между Биткоином, Lightning и Liquid, включая Boltz, Indra, Lightning Loop и PeerSwap.',
    en: 'Swap services and tools for Bitcoin, Lightning and Liquid, including Boltz, Indra, Lightning Loop and PeerSwap.',
  },
  tangem: {
    ru: 'Устройства и приложение кошелька Tangem.',
    en: 'Tangem wallet devices and app.',
  },
  trezor: {
    ru: 'Устройства Trezor (Model One, Model T и Safe 5), прошивки и Trezor Suite.',
    en: 'Trezor devices (Model One, Model T and Safe 5), firmware and Trezor Suite.',
  },
  umbrel: {
    ru: 'Платформа для домашней ноды Umbrel и umbrelOS.',
    en: 'Umbrel home node platform and umbrelOS.',
  },
  'wasabi-wallet': {
    ru: 'Настольный биткоин-кошелёк Wasabi.',
    en: 'Wasabi desktop Bitcoin wallet.',
  },
  zeus: {
    ru: 'Lightning-кошелёк ZEUS и управление нодой из приложения.',
    en: 'ZEUS Lightning wallet and in-app node management.',
  },
} satisfies Record<ProductSubscriptionId, Record<'ru' | 'en', string>>;
