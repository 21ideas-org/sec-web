import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { parse } from 'ultrahtml';
import { querySelector } from 'ultrahtml/selector';
import { SUPPORT_LN_ADDRESS, SUPPORT_ONCHAIN } from '../src/consts.ts';
import { sourceTotals } from '../src/source-totals.ts';
import { displayUrgency } from '../src/status.ts';
import { displayAudience } from '../src/audience.ts';

import {
  FIXTURES,
  REPOSITORY,
  buildSite,
  copySite,
  corpus,
  frontmatter,
  rowAudiences,
  rowFor,
  rssContent,
  rssItemFor,
  subscriptionItems,
  text,
  withTemporaryDirectory,
} from './helpers/site.mjs';

const PRODUCER_FIXTURE_ID = 'fixture-2026-09-05-producer-alert';
/**
 * Точные байты merged producer-фикстур: ревизия и SHA-256 пинятся парой.
 * `audiences` — фикстура из issue #92 (несколько групп в одном оповещении);
 * предыдущие ревизии остаются как явное legacy-покрытие, а не заменяются.
 */
const NEW_PRODUCERS = [
  {
    name: 'tags',
    revision: '936392aa52d8c72060bb3baf5568ae0b2167886e',
    digest: 'a1cfc1379675680d3aee74c1a5d582b626f432d7ac2f7d67cfacfc15dfbabad3',
    tags: ['exploitation_confirmed', 'patch_available'],
    audience: ['держатели'],
    labels: [['holders', 'Ходлеры']],
  },
  {
    name: 'empty',
    revision: '936392aa52d8c72060bb3baf5568ae0b2167886e',
    digest: '63faf211ed8b350ae1e8ba8944d208cba54ea2c295765db7c0cc494c04e2a072',
    tags: [],
    audience: ['держатели'],
    labels: [['holders', 'Ходлеры']],
  },
  {
    name: 'audiences',
    revision: '332fba83203d2a80daabfd91c33f351fb6fb106a',
    digest: '300a4d43eb0a3981876d75a4591777a1983fbed3fc107a273fd0e055647f4eee',
    tags: ['exploitation_confirmed', 'patch_available'],
    audience: ['holders', 'developers'],
    labels: [['holders', 'Ходлеры'], ['developers', 'Разработчики']],
  },
];
const PRODUCER_SHA256 = '4703b93ff04788c0833c670ee9d5d93ccedf1425229f4846c9274c996a56ea21';
const EN_V1_FIXTURE_ID = 'fixture-2026-09-05-en-contract-v1';
const RU_EN_V1_SHA256 = 'ceb973f94ba52cebd20b323e95d919e7f45e6a6afe7ac6a41b5195a22a745beb';
const EN_V1_SHA256 = '19a7306f50bdd9d62d6fa37f523bf69b7db3325658fdfe3114cc9dfe996f742b';
/** Бейдж известной аудитории — всегда ссылка в отфильтрованную ленту. */
const audienceLink = (id, label) => `<a class="aud aud-link" href="/ru/feed/?audience=${id}">${label}</a>`;
const legacyBadge = (label) => `<span class="aud aud-badge">${label}</span>`;
/** Одна статичная OG-карточка на локаль; статусные карточки кодом не выбираются. */
const RU_OG = 'https://tower21.org/og/ru.png';
const EN_OG = 'https://tower21.org/og/en.png';
const LEGACY_OG = ['critical', 'unpatched', 'patched', 'default'];
const OG_ALT = {
  [RU_OG]: 'Tower 21 — Критические оповещения экосистемы Биткоина',
  [EN_OG]: 'Tower 21 — Bitcoin Security Alerts',
};
// Все og:* и twitter:* meta страницы как [key, content].
const shareMeta = (page) => [...page.matchAll(/<meta (?:property|name)="((?:og|twitter):[^"]*)" content="([^"]*)"/g)]
  .map(([, key, content]) => [key, content]);
const metaValue = (page, key) => {
  const values = shareMeta(page).filter(([name]) => name === key).map(([, content]) => content);
  assert.equal(values.length, 1, `page must declare exactly one ${key}`);
  return values[0];
};
const assertLocaleOg = (page, expected, name) => {
  assert.equal(metaValue(page, 'og:image'), expected, name);
  assert.equal(metaValue(page, 'og:image:width'), '1200', name);
  assert.equal(metaValue(page, 'og:image:height'), '630', name);
  assert.equal(metaValue(page, 'og:image:alt'), OG_ALT[expected], name);
  assert.equal(metaValue(page, 'twitter:image'), expected, name);
  assert.equal(metaValue(page, 'twitter:card'), 'summary_large_image', name);
  for (const legacy of LEGACY_OG) assert.ok(!page.includes(`/og/${legacy}.png`), `${name} references ${legacy}.png`);
  assert.equal(metaValue(page, 'og:site_name'), 'Tower 21', name);
  if (expected === EN_OG) {
    assert.ok(!page.includes('/og/ru.png'), `${name} references the Russian card`);
    for (const [key, content] of shareMeta(page)) {
      assert.doesNotMatch(content, /\p{Script=Cyrillic}/u, `${name} ${key} contains Cyrillic`);
    }
  }
};

const INCIDENT_IDS = [
  'btcpay-2026-08-26-cln-routes-off',
  'btcpay-2026-08-29-cln-26067',
  'cln-2026-08-27-offline-guidance',
  'cln-2026-08-28-blockstream-advisory',
  'cln-2026-08-28-release-26067',
  'ledger-2026-08-27-donjon-bulletins',
  'ledger-2026-08-28-qr-phishing',
  'npm-2026-08-29-test-in-one',
  'start9-2026-08-26-cln-update',
  'umbrel-2026-08-27-cln-update',
];

const BACKFILL = [
  ['specter-2026-09-01-security-alert', null],
  ['specter-2026-09-01-security-alert-upd', 'specter-2026-09-01-security-alert'],
  ['specter-2026-09-01-security-alert-upd2', 'specter-2026-09-01-security-alert'],
  ['start9-2026-09-01-security-alert', 'start9-2026-08-26-cln-update'],
  ['core-lightning-2026-09-02-security-alert', 'start9-2026-08-26-cln-update'],
  ['ghsa-malware-2026-09-03-security-alert', null],
  ['trezor-2026-09-04-security-alert', null],
];

const BACKFILL_NEWEST_FIRST = [...BACKFILL].reverse().map(([id]) => id);

const ARCHIVE_SOURCE_URLS = new Map([
  ['2013-08-11-android-securerandom', 'https://bitcoin.org/en/alert/2013-08-11-android'],
  ['2014-04-11-heartbleed', 'https://bitcoin.org/en/alert/2014-04-11-heartbleed'],
  ['2018-11-20-event-stream-copay', 'https://blog.npmjs.org/post/180565383195/details-about-the-event-stream-incident'],
  ['2020-01-31-trezor-voltage-glitch', 'https://blog.trezor.io/our-response-to-the-read-protection-downgrade-attack-28d23f8949c6'],
  ['2020-05-18-coldcard-laser', 'https://blog.coinkite.com/laser-fault-injection/'],
  ['2021-05-11-cake-wallet-seeds', 'https://milksad.info/posts/research-update-9/'],
  ['2022-06-07-electrum-file-scheme', 'https://github.com/spesmilo/electrum/security/advisories/GHSA-4fh4-hx35-r355'],
  ['2023-08-08-milk-sad', 'https://milksad.info/disclosure.html'],
  ['2023-11-14-randstorm', 'https://www.unciphered.com/disclosure-of-vulnerable-bitcoin-wallet-library-2/'],
  ['2024-01-04-bip3x-weak-rng', 'https://milksad.info/posts/research-update-4/'],
  ['2025-04-03-pypi-bitcoinlib', 'https://www.reversinglabs.com/blog/malicious-python-packages-target-popular-bitcoin-library'],
  ['2026-01-30-phpcoinaddress', 'https://milksad.info/posts/research-update-18/'],
  ['2026-07-30-coldcard-entropy', 'https://blog.coinkite.com/entropy-technical-backgrounder/'],
]);

const ROOT_FIXTURE_ID = 'fixture-2031-09-04-status-axes';
const UPDATE_FIXTURE_ID = 'fixture-2031-09-05-status-update';
const UNKNOWN_FIXTURE_ID = 'fixture-2032-09-04-unknown-status';
const LEGACY_AUDIENCE_FIXTURE_ID = 'fixture-2030-09-04-legacy-audience';
const EMPTY_AUDIENCE_FIXTURE_ID = 'fixture-2029-09-04-empty-audience';
const MISSING_AUDIENCE_FIXTURE_ID = 'fixture-2028-09-04-missing-audience';
const SOURCE_FIXTURE_LABEL = `Source & <safe> "double" 'single'`;
const SOURCE_FIXTURE_URL = `https://sources.example/path?amp=1&lt=<tag>&double="quoted"&single='quoted'`;
const SECOND_SOURCE_FIXTURE_URL = 'https://second.example/source?one=1&two=2';

const rootFixture = `---
title: "Status axes fixture"
description: "All canonical axes coexist"
pubDate: 2031-09-04T12:00:00.000Z
urgency: ["#патча_нет"]
audience: ["держатели"]
product: "Fixture"
vendor: "Fixture Vendor"
action: "Use the safe release"
exploitationStatus: "active"
fixStatus: "available"
updateSufficiency: "additional_action_required"
actionTiming: "now"
hijacked: true
incidentKey: "fixture-thread"
links:
  - label: "must not render for hijack"
    url: "https://untrusted.example/"
---
`;

const updateFixture = `---
title: "Status axes update fixture"
description: "Update remains in the root thread"
pubDate: 2031-09-05T12:00:00.000Z
urgency: []
audience: ["операторы"]
product: "Fixture"
vendor: "Fixture Vendor"
action: "Review the update"
exploitationStatus: "observed"
fixStatus: "partial"
updateSufficiency: "additional_action_required"
actionTiming: "now"
hijacked: false
incidentKey: "fixture-thread"
parent: "${ROOT_FIXTURE_ID}"
links:
  - label: 'Source & <safe> "double" ''single'''
    url: 'https://sources.example/path?amp=1&lt=<tag>&double="quoted"&single=''quoted'''
  - label: "Second source"
    url: "${SECOND_SOURCE_FIXTURE_URL}"
---
`;

const unknownFixture = `---
title: "Unknown status fixture"
description: "Unknown canonical values stay neutral"
pubDate: 2032-09-04T12:00:00.000Z
urgency: ["#патч_есть"]
audience: ["developers", "держатели", "holders", "разработчики", "всем", "<audience & unknown>"]
product: "Fixture"
vendor: "Fixture Vendor"
exploitationStatus: "future_exploitation_state"
fixStatus: "future_fix_state"
updateSufficiency: "future_sufficiency_state"
actionTiming: "future_timing_state"
hijacked: false
incidentKey: "fixture-unknown"
links: []
---
`;

const legacyAudienceFixture = `---
title: "Legacy audience fixture"
description: "Broad audience aliases remain unresolved"
pubDate: 2030-09-04T12:00:00.000Z
urgency: []
audience: ["all", "все", "всем"]
links: []
---
`;

const emptyAudienceFixture = `---
title: "Empty audience fixture"
description: "An empty list remains empty"
pubDate: 2029-09-04T12:00:00.000Z
urgency: []
audience: []
links: []
---
`;

const missingAudienceFixture = `---
title: "Missing audience fixture"
description: "A missing field uses the empty default"
pubDate: 2028-09-04T12:00:00.000Z
urgency: []
links: []
---
`;

async function installProducer(site) {
  const bytes = await readFile(join(FIXTURES, 'site-generated-alert.md'));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), PRODUCER_SHA256);
  const path = join(site, 'src/content/incidents', `${PRODUCER_FIXTURE_ID}.md`);
  await writeFile(path, bytes);
  assert.deepEqual(await readFile(path), bytes);
  return frontmatter(bytes.toString('utf8'));
}

test('temporary fixture cleanup also runs after a failed assertion', async () => {
  let created;
  await assert.rejects(
    withTemporaryDirectory(async (directory) => {
      created = directory;
      const site = join(directory, 'site');
      await copySite(site);
      await installProducer(site);
      throw new Error('intentional fixture failure');
    }),
    /intentional fixture failure/,
  );
  assert.equal(existsSync(created), false);
  assert.equal(existsSync(join(REPOSITORY, 'src/content/incidents', `${PRODUCER_FIXTURE_ID}.md`)), false);
});

test('English routes stay honest with an empty corpus and a paired artifact', async () => {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site, { emptyEnglishIncidents: true });
    let build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    const emptyFeed = await text(join(site, 'dist/en/feed/index.html'));
    const emptyHome = await text(join(site, 'dist/en/index.html'));
    const emptyRss = await text(join(site, 'dist/en/rss.xml'));
    const ruFeed = await text(join(site, 'dist/ru/feed/index.html'));
    assert.match(ruFeed, /<html lang="ru">/);
    assert.match(ruFeed, /rel="canonical" href="https:\/\/tower21\.org\/ru\/feed\/"/);
    assert.match(emptyFeed, /No English alerts yet/);
    assert.match(emptyHome, /No English alerts yet/);
    assert.doesNotMatch(emptyFeed, /Russian feed/);
    assert.doesNotMatch(emptyHome, /Russian feed/);
    assert.match(emptyFeed, /data-language-switch[^>]*href="\/ru\/feed\/"/);
    for (const [route, locale, canonical, otherLocale, counterpart] of [
      ['', 'en', '/', 'ru', '/ru/'],
      ['en/', 'en', '/', 'ru', '/ru/'],
      ['ru/', 'ru', '/ru/', 'en', '/'],
    ]) {
      const html = await text(join(site, `dist/${route}index.html`));
      const page = parse(html);
      const attr = (selector, name) => querySelector(page, selector)?.attributes[name];
      assert.equal(attr('html', 'lang'), locale, route);
      assert.equal(attr('link[rel="canonical"]', 'href'), `https://tower21.org${canonical}`);
      assert.equal(attr('meta[property="og:url"]', 'content'), `https://tower21.org${canonical}`);
      assert.equal(attr(`link[hreflang="${locale}"]`, 'href'), `https://tower21.org${canonical}`);
      assert.equal(attr(`link[hreflang="${otherLocale}"]`, 'href'), `https://tower21.org${counterpart}`);
      assert.equal(attr('header .brand-home', 'href'), canonical);
      assert.equal(attr('footer .footer-home', 'href'), canonical);
      assert.equal(attr('nav [aria-current="page"]', 'href'), canonical);
      assert.equal(attr('[data-language-switch]', 'href'), counterpart);
      assert.equal(attr('[data-language-switch]', 'aria-label'), locale === 'en' ? 'Switch to Russian' : 'Switch to English');
      assert.equal(attr('link[type="application/rss+xml"]', 'href'),
        locale === 'en' ? 'https://tower21.org/en/rss.xml' : 'https://tower21.org/rss.xml');
      assert.match(html, locale === 'en' ? /No English alerts yet/ : /Последний инцидент/);
      assert.doesNotMatch(html, locale === 'en' ? /Последний инцидент/ : /No English alerts yet/);
    }
    assert.match(emptyHome, /<svg class="icon icon-world"[^>]*stroke-width="2"/);
    assert.doesNotMatch(emptyHome.match(/<nav class="nav">([\s\S]*?)<\/nav>/)?.[1] ?? '', /Русский|English/);
    assert.doesNotMatch(emptyRss, /<item>/);
    assert.doesNotMatch(emptyFeed, /\/en\/incidents\/aqua-/);
    assert.equal(existsSync(join(site, 'dist/en/incidents/blink-2026-09-19-security-alert/index.html')), false);
    assert.match(emptyFeed, /rel="canonical" href="https:\/\/tower21\.org\/en\/feed\/"/);
    assert.match(emptyFeed, /hreflang="ru" href="https:\/\/tower21\.org\/ru\/feed\/"/);
    assert.match(emptyFeed, /href="https:\/\/tower21\.org\/en\/rss\.xml"/);
    const distFiles = await readdir(join(site, 'dist'));
    const sitemaps = await Promise.all(distFiles.filter(name => /^sitemap-\d+\.xml$/.test(name))
      .map(name => text(join(site, 'dist', name))));
    const locations = new Set(sitemaps.flatMap(xml => Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1])));
    for (const route of ['/', '/ru/', '/en/feed/', '/en/about/', '/en/sources/', '/en/support/',
      '/ru/feed/', '/ru/about/', '/ru/sources/', '/ru/support/', '/ru/subscribe/', '/ru/updates/']) {
      assert.ok(locations.has(`https://tower21.org${route}`), route);
    }
    assert.ok(!locations.has('https://tower21.org/en/'));
    for (const route of ['about', 'sources', 'support']) {
      const page = await text(join(site, `dist/en/${route}/index.html`));
      assert.match(page, /<html lang="en">/);
      assert.ok(page.includes(`data-language-switch href="/ru/${route}/"`));
      const russian = await text(join(site, `dist/ru/${route}/index.html`));
      assert.ok(russian.includes(`data-language-switch href="/en/${route}/"`));
      assert.ok(page.includes(`https://tower21.org/en/${route}/`));
    }
    for (const route of ['feed', 'about', 'sources', 'support', 'subscribe', 'updates']) {
      const legacy = await text(join(site, `dist/${route}/index.html`));
      const canonical = await text(join(site, `dist/ru/${route}/index.html`));
      assert.equal(legacy, canonical, route);
      assert.match(legacy, /<html lang="ru">/);
      assert.ok(legacy.includes(`rel="canonical" href="https://tower21.org/ru/${route}/"`));
      assert.ok(legacy.includes(`property="og:url" content="https://tower21.org/ru/${route}/"`));
      assert.ok(!locations.has(`https://tower21.org/${route}/`));
    }
    // Pages serves the root 404.html for every missing path, /en/incidents/<slug>/ included:
    // it is the only fallback artifact, and nothing builds a separate /en/404.
    const artifacts = await readdir(join(site, 'dist'), { recursive: true });
    assert.deepEqual(artifacts.filter((path) => /(^|\/)404(\.html|\/|$)/.test(path)), ['404.html']);
    const supportPages = artifacts.filter(path => path.endsWith('.html')).sort();
    for (const path of supportPages) {
      const html = await text(join(site, 'dist', path));
      const supportPage = ['support/index.html', 'ru/support/index.html', 'en/support/index.html'].includes(path);
      for (const address of [SUPPORT_LN_ADDRESS, SUPPORT_ONCHAIN]) {
        assert.equal(html.includes(address), supportPage, path);
      }
    }
    assert.match(await text(join(site, 'dist/ru/support/index.html')), /tower21\.org\/ru\/support\//);
    assert.equal(existsSync(join(site, 'dist/ru/incidents/unknown-tower21-alert/index.html')), false);
    assert.ok(![...locations].some(url => new URL(url).pathname.startsWith('/404')));
    assert.equal(existsSync(join(site, 'dist/en/incidents/fixture-missing-en/index.html')), false);
    const fallback = await text(join(site, 'dist/404.html'));
    // Served under nested missing URLs, so every local link and asset must be root-absolute.
    assert.doesNotMatch(fallback, /(?:href|src)="(?!https?:\/\/|\/|#)/);
    assertLocaleOg(fallback, EN_OG, 'shared 404');
    assert.match(fallback, /<html lang="en">/);
    assert.match(fallback, /<title>Page unavailable · Tower 21<\/title>/);
    assert.match(fallback, /rel="canonical" href="https:\/\/tower21\.org\/404\.html"/);
    assert.match(fallback, /property="og:url" content="https:\/\/tower21\.org\/404\.html"/);
    assert.match(fallback, /English incident feed/);
    assert.match(fallback, /href="https:\/\/tower21\.org\/en\/rss\.xml"/);
    assert.match(fallback, /href="\/en\/feed"/);
    assert.doesNotMatch(fallback, /Страница собирается|data-ru-404|DOMContentLoaded|<noscript>/);

    const ru = await readFile(join(FIXTURES, 'site-generated-alert-ru-en-v1.md'));
    const en = await readFile(join(FIXTURES, 'site-generated-alert-en-v1.md'));
    await writeFile(join(site, 'src/content/incidents', `${EN_V1_FIXTURE_ID}.md`), ru);
    await mkdir(join(site, 'src/content/en/incidents'), { recursive: true });
    await writeFile(join(site, 'src/content/en/incidents', `${EN_V1_FIXTURE_ID}.md`), en);
    const hijackId = 'fixture-en-hijack';
    await writeFile(join(site, 'src/content/en/incidents', `${hijackId}.md`), en.toString('utf8')
      .replace('Coldcard advisory update', 'English hijack warning')
      .replace('  - "holders"', '  - "holders"\n  - "all"')
      .replace('"hijacked": false', '"hijacked": true')
      .replace('  - "patch_available"', '  - "patch_available"\n  - "patch_unavailable"')
      .replace('"enPublishedAt": "2026-09-06T00:04:59.000Z"', '"enPublishedAt": "2026-09-06T00:05:00.000Z"'));
    build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    assert.match(`${build.stdout}\n${build.stderr}`, /Conflicting patch status tags: both patch claims omitted/);
    const enPage = await text(join(site, 'dist/en/incidents', EN_V1_FIXTURE_ID, 'index.html'));
    for (const path of ['dist/index.html', 'dist/en/index.html']) {
      const home = await text(join(site, path));
      assert.match(home, /Latest alert/);
      assert.ok(home.includes(`href="/en/incidents/${EN_V1_FIXTURE_ID}/"`));
      assert.doesNotMatch(home, /No English alerts yet/);
    }
    const hijackPage = await text(join(site, 'dist/en/incidents', hijackId, 'index.html'));
    const ruPage = await text(join(site, 'dist/incidents', EN_V1_FIXTURE_ID, 'index.html'));
    const feed = await text(join(site, 'dist/en/feed/index.html'));
    const rss = await text(join(site, 'dist/en/rss.xml'));
    assert.match(enPage, /hreflang="ru"/);
    assert.ok(enPage.includes(`data-language-switch href="/ru/incidents/${EN_V1_FIXTURE_ID}/"`));
    const sitemapAfterPair = await text(join(site, 'dist/sitemap-0.xml'));
    assert.ok(sitemapAfterPair.includes(`<loc>https://tower21.org/ru/incidents/${EN_V1_FIXTURE_ID}/</loc>`));
    assert.ok(sitemapAfterPair.includes(`<loc>https://tower21.org/en/incidents/${EN_V1_FIXTURE_ID}/</loc>`));
    assert.ok(!sitemapAfterPair.includes(`<loc>https://tower21.org/incidents/${EN_V1_FIXTURE_ID}/</loc>`));
    assert.ok(ruPage.includes(`data-language-switch href="/en/incidents/${EN_V1_FIXTURE_ID}/"`));
    assert.match(hijackPage, /data-language-switch[^>]*href="\/ru\/feed\/"/);
    assert.match(enPage, /Actions to take/);
    assert.match(enPage, /<strong>Source:<\/strong>/);
    assert.doesNotMatch(enPage, /Что делать|Источник:/);
    assert.match(hijackPage, /appears to be compromised/);
    assert.doesNotMatch(hijackPage, /href="https:\/\/coldcard\.com\/security"/);
    assert.doesNotMatch(hijackPage, /hreflang="ru"/);
    assert.match(ruPage, /hreflang="en"/);
    assert.match(feed, /\/en\/feed\?audience=holders/);
    assert.match(rss, /<language>en<\/language>/);
    assert.match(rss, /<\/description><link>https:\/\/tower21\.org\/<\/link><language>en<\/language>/);
    assert.match(rss, /<category>Hodlers<\/category>/);
    assert.ok(rssItemFor(rss, hijackId, 'en').item.includes('<category>All — legacy category</category>'));
    assert.match(rss, /&lt;strong&gt;Actions to take:&lt;\/strong&gt;/);
    assert.doesNotMatch(rssItemFor(rss, hijackId, 'en').item, /coldcard\.com\/security/);
    assert.doesNotMatch(rssItemFor(rss, hijackId, 'en').item, /<category>Patch available<\/category>|<category>No patch available<\/category>/);
    assert.match(rss, /<category>Exploitation confirmed<\/category>/);
    assert.match(rss, /<category>Patch available<\/category>/);
    assert.match(rss, /<pubDate>Sun, 06 Sep 2026 00:04:59 GMT<\/pubDate>/);
    assert.match(rss, new RegExp(`<guid isPermaLink="true">https://sec\\.21ideas\\.org/en/incidents/${EN_V1_FIXTURE_ID}/</guid>`));
  });
});

test('both locale incident pages render normalized product and vendor subjects', async () => {
  const subjects = [
    ['ledger-2026-10-13-security-alert', 'Ledger'],
    ['bisq-2026-11-05-security-alert-upd', 'Bisq 2 · Bisq'],
    ['liana-2026-09-15-security-alert', 'Liana · Liana / Wizardsardine'],
    ['blockstream-green-2026-11-18-security-alert', 'Blockstream GDK · Blockstream'],
    ['blink-2026-11-20-security-alert', 'Blink mobile wallet · Blink Wallet'],
    ['bluewallet-2026-11-30-security-alert', 'BlueWallet'],
    ['seedsigner-2026-10-30-security-alert', 'Trezor · SeedSigner'],
    ['trezor-2026-10-30-security-alert', 'Trezor · Trezor / SatoshiLabs'],
    ['keystone-2026-10-30-security-alert', 'Keystone'],
    ['keystone-2026-11-05-security-alert', 'Keystone'],
    ['seedsigner-2026-10-26-security-alert', 'Passport · SeedSigner'],
    ['passport-2026-11-23-security-alert', 'Passport · Foundation Devices / Passport'],
    ['mempool-2026-09-08-security-alert', 'Liquid Network · mempool.space'],
    ['aqua-2026-09-17-security-alert', 'Elements · Aqua Wallet'],
    ['blockstream-blog-2026-09-09-security-alert', 'Elements / Liquid Network · Blockstream'],
  ];
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    for (const locale of ['', 'en']) {
      for (const [slug, subject] of subjects) {
        const page = await text(join(site, 'dist', locale, 'incidents', slug, 'index.html'));
        assert.ok(page.includes(`<div class="eyebrow">${subject}</div>`), `${locale || 'ru'}/${slug}: ${subject}`);
      }
    }
  });
});

test('source display semantics are shared by incident pages and RSS', async () => {
  const cases = [
    {
      id: 'source-single-x',
      links: [{ label: 'twitter.com', url: 'https://twitter.com/Single_Handle/status/100' }],
      page: '<p><strong>Источник:</strong> <a href="https://x.com/Single_Handle/status/100" rel="noopener">x.com - Single_Handle</a></p>',
      rss: '<p><strong>Источник:</strong> <a href="https://x.com/Single_Handle/status/100">x.com - Single_Handle</a></p>',
    },
    {
      id: 'source-mixed-x',
      links: [
        { label: 'twitter.com', url: 'https://twitter.com/First/status/200' },
        { label: 'x.com', url: 'https://x.com/Second/status/201' },
      ],
      expected: [
        ['https://x.com/First/status/200', 'x.com - First'],
        ['https://x.com/Second/status/201', 'x.com - Second'],
      ],
    },
    {
      id: 'source-duplicate-x',
      links: [
        { label: 'first', url: 'https://twitter.com/Original/status/300' },
        { label: 'duplicate', url: 'https://x.com/Renamed/status/300' },
      ],
      expected: [['https://x.com/Original/status/300', 'x.com - Original']],
    },
    {
      id: 'source-distinct-x',
      links: [
        { label: 'first', url: 'https://x.com/SameHandle/status/400' },
        { label: 'second', url: 'https://twitter.com/SameHandle/status/401' },
      ],
      expected: [
        ['https://x.com/SameHandle/status/400', 'x.com - SameHandle'],
        ['https://x.com/SameHandle/status/401', 'x.com - SameHandle'],
      ],
    },
    {
      id: 'source-fallbacks',
      links: [
        { label: 'Safe article', url: 'https://example.com/advisory' },
        { label: 'Lookalike X', url: 'https://x.com.example/Fake/status/500' },
      ],
      expected: [
        ['https://example.com/advisory', 'Safe article'],
        ['https://x.com.example/Fake/status/500', 'Lookalike X'],
      ],
    },
    { id: 'source-empty', links: [] },
    {
      id: 'source-hijacked',
      hijacked: true,
      links: [{ label: 'must stay hidden', url: 'https://x.com/Compromised/status/600' }],
    },
  ];

  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    for (const [index, fixture] of cases.entries()) {
      await writeFile(join(site, `src/content/incidents/${fixture.id}.md`), `---
title: "${fixture.id}"
description: "Source display fixture"
pubDate: 2039-01-${String(index + 1).padStart(2, '0')}T00:00:00.000Z
hijacked: ${fixture.hijacked ?? false}
links: ${JSON.stringify(fixture.links)}
---
`);
    }

    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    const rss = await text(join(site, 'dist/rss.xml'));

    for (const fixture of cases) {
      const page = await text(join(site, `dist/incidents/${fixture.id}/index.html`));
      const content = rssContent(rssItemFor(rss, fixture.id).item);
      if (fixture.page) {
        assert.ok(page.includes(fixture.page), fixture.id);
        assert.ok(content.includes(fixture.rss), `${fixture.id} RSS`);
        assert.ok(!page.includes('<ul>'), `${fixture.id} page became plural`);
        assert.ok(!content.includes('<ul>'), `${fixture.id} RSS became plural`);
      } else if (fixture.expected) {
        for (const [url, label] of fixture.expected) {
          assert.ok(page.includes(`<a href="${url}" rel="noopener">${label}</a>`), `${fixture.id} page ${url}`);
          assert.ok(content.includes(`<a href="${url}">${label}</a>`), `${fixture.id} RSS ${url}`);
        }
        if (fixture.expected.length === 1) {
          assert.ok(page.includes('<strong>Источник:</strong>'), fixture.id);
          assert.ok(content.includes('<strong>Источник:</strong>'), `${fixture.id} RSS`);
          assert.ok(!page.includes('<ul>'), `${fixture.id} page duplicate was not singular`);
          assert.ok(!content.includes('<ul>'), `${fixture.id} RSS duplicate was not singular`);
        } else {
          assert.ok(page.includes('<strong>Источники:</strong>'), fixture.id);
          assert.match(page, /<ul>[\s\S]*<li>/, fixture.id);
          assert.ok(content.includes('<strong>Источники:</strong>'), `${fixture.id} RSS`);
          assert.match(content, /<ul>[\s\S]*<li>/, `${fixture.id} RSS`);
        }
      } else {
        assert.ok(!page.includes('class="links"'), fixture.id);
        assert.ok(!content.includes('<strong>Источник'), `${fixture.id} RSS`);
        for (const link of fixture.links) {
          assert.ok(!page.includes(link.url), `${fixture.id} page leaked a source`);
          assert.ok(!content.includes(link.url), `${fixture.id} RSS leaked a source`);
        }
      }
    }
  });
});

test('frontmatter accepts equivalent key styles and rejects invalid required dates', () => {
  assert.deepEqual(
    frontmatter('---\n"pubDate": "2026-09-06T00:00:00Z"\n"parent": "root"\n---\n'),
    frontmatter('---\npubDate: 2026-09-06T00:00:00Z\nparent: root\n---\n'),
  );
  assert.throws(() => frontmatter('---\ntitle: Missing date\n---\n'));
  assert.throws(() => frontmatter('---\n"pubDate": "not-a-date"\n---\n'));
  assert.throws(() => frontmatter('---\n"pubDate": [broken\n---\n'));
});

test('actual content schema rejects malformed required fields in the temporary site', async () => {
  for (const [fields, expectedField] of [
    ['', 'pubDate'],
    ['"pubDate": "not-a-date"\n', 'pubDate'],
    ['pubDate: 2030-09-04T12:00:00.000Z\naudience: "holders"\n', 'audience'],
    ['pubDate: 2030-09-04T12:00:00.000Z\nstatusTags: "patch_available"\n', 'statusTags'],
    ['pubDate: 2030-09-04T12:00:00.000Z\nstatusTags: [42]\n', 'statusTags'],
  ]) {
    await withTemporaryDirectory(async (directory) => {
      const site = join(directory, 'site');
      await copySite(site);
      await writeFile(join(site, 'src/content/incidents/fixture-invalid-shape.md'),
        `---\ntitle: Invalid shape fixture\n${fields}---\n`);
      const build = buildSite(site);
      assert.notEqual(build.status, 0);
      assert.match(`${build.stdout}\n${build.stderr}`, new RegExp(expectedField));
      assert.match(`${build.stdout}\n${build.stderr}`, /InvalidContentEntryDataError/);
    });
  }
});

test('isolated generated fixtures preserve routes, archive behavior, status rendering, and threads', async () => {
  let created;
  await withTemporaryDirectory(async (directory) => {
    created = directory;
    const site = join(directory, 'site');
    // Keep the original dated producer bytes and their historical threads inside the RSS window.
    await copySite(site, { russianIncidentIds: new Set([...INCIDENT_IDS, ...BACKFILL.map(([id]) => id)]) });
    const producer = await installProducer(site);
    const newProducers = [];
    for (const producerSpec of NEW_PRODUCERS) {
      const { name, revision, digest, tags, audience } = producerSpec;
      const bytes = await readFile(join(FIXTURES, `site-generated-alert-${name}.md`));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, `${revision}: ${name}`);
      const id = `fixture-2026-09-05-producer-${name}`;
      await writeFile(join(site, 'src/content/incidents', `${id}.md`), bytes);
      assert.deepEqual(await readFile(join(site, 'src/content/incidents', `${id}.md`)), bytes);
      const data = frontmatter(bytes.toString('utf8'));
      assert.deepEqual(data.statusTags, tags);
      // Байты не правятся: аудитории проверяются такими, какими их прислал producer.
      assert.deepEqual(data.audience, audience, `${revision}: ${name} audience`);
      for (const field of ['urgency', 'exploitationStatus', 'fixStatus', 'updateSufficiency', 'actionTiming', 'reason', 'linkRefs', 'telegramUrl', 'sourceUrl']) {
        assert.ok(!(field in data), `${field} leaked into new producer ${name}`);
      }
      newProducers.push({ ...producerSpec, id, data });
    }

    const fixtureDirectory = join(site, 'src/content/incidents');
    await writeFile(join(fixtureDirectory, `${ROOT_FIXTURE_ID}.md`), rootFixture);
    await writeFile(join(fixtureDirectory, `${UPDATE_FIXTURE_ID}.md`), updateFixture);
    await writeFile(join(fixtureDirectory, `${UNKNOWN_FIXTURE_ID}.md`), unknownFixture);
    await writeFile(join(fixtureDirectory, `${LEGACY_AUDIENCE_FIXTURE_ID}.md`), legacyAudienceFixture);
    await writeFile(join(fixtureDirectory, `${EMPTY_AUDIENCE_FIXTURE_ID}.md`), emptyAudienceFixture);
    await writeFile(join(fixtureDirectory, `${MISSING_AUDIENCE_FIXTURE_ID}.md`), missingAudienceFixture);

    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);

    for (const id of INCIDENT_IDS) {
      assert.equal(existsSync(join(site, 'dist/incidents', id, 'index.html')), true, id);
    }

    const generatedBackfill = [];
    for (const [id, expectedParent] of BACKFILL) {
      const source = await text(join(site, 'src/content/incidents', `${id}.md`));
      const actualParent = frontmatter(source).parent ?? null;
      assert.equal(actualParent, expectedParent, `${id} parent changed`);
      assert.ok(!('telegramUrl' in frontmatter(source)), `${id} contains telegramUrl`);
      assert.ok(!source.includes('t.me/c/4443934489'), `${id} contains a private Telegram URL`);
      const page = join(site, 'dist/incidents', id, 'index.html');
      assert.equal(existsSync(page), true, id);
      generatedBackfill.push(await text(page));
    }

    const feed = await text(join(site, 'dist/feed/index.html'));
    const rss = await text(join(site, 'dist/rss.xml'));
    let feedPosition = -1;
    let rssPosition = -1;
    for (const id of BACKFILL_NEWEST_FIRST) {
      const nextFeedPosition = feed.indexOf(`/incidents/${id}/`);
      const nextRssPosition = rss.indexOf(`<link>https://tower21.org/ru/incidents/${id}/</link>`);
      assert.ok(nextFeedPosition > feedPosition, `${id} is missing or out of order in feed`);
      assert.ok(nextRssPosition > rssPosition, `${id} is missing or out of order in RSS`);
      feedPosition = nextFeedPosition;
      rssPosition = nextRssPosition;
    }
    for (const [id, expectedUrl] of ARCHIVE_SOURCE_URLS) {
      const source = await text(join(site, 'src/content/archive', `${id}.md`));
      const actualUrl = frontmatter(source).sourceUrl;
      assert.equal(actualUrl, expectedUrl, `${id} sourceUrl changed`);
      assert.equal(existsSync(join(site, 'dist/incidents', id, 'index.html')), false, id);
      assert.ok(feed.includes(expectedUrl), `${id} missing from archive feed`);
      assert.ok(!rss.includes(expectedUrl), `${id} leaked into RSS`);
    }

    const rootPage = await text(join(site, 'dist/incidents', ROOT_FIXTURE_ID, 'index.html'));
    const updatePage = await text(join(site, 'dist/incidents', UPDATE_FIXTURE_ID, 'index.html'));
    const unknownPage = await text(join(site, 'dist/incidents', UNKNOWN_FIXTURE_ID, 'index.html'));
    const legacyAudiencePage = await text(join(site, 'dist/incidents', LEGACY_AUDIENCE_FIXTURE_ID, 'index.html'));
    const emptyAudiencePage = await text(join(site, 'dist/incidents', EMPTY_AUDIENCE_FIXTURE_ID, 'index.html'));
    const missingAudiencePage = await text(join(site, 'dist/incidents', MISSING_AUDIENCE_FIXTURE_ID, 'index.html'));
    const index = await text(join(site, 'dist/ru/index.html'));
    assert.ok(!index.includes('без патча'));
    assert.ok(!index.includes('Без патча'));

    assert.ok(rootPage.includes('Эксплуатация подтверждена'));
    assert.ok(rootPage.includes('Патч есть'));
    assert.ok(!rootPage.includes('#патча_нет'));
    assert.ok(!updatePage.includes('#патч_частичный'));
    assert.ok(!updatePage.includes('class="u u-warn"'));
    // Exploitation colors the status UI but no longer chooses the preview card.
    assertLocaleOg(updatePage, RU_OG, 'update');
    assertLocaleOg(rootPage, RU_OG, 'root');
    assertLocaleOg(index, RU_OG, 'index');

    const hijack = rootPage.match(/<aside class="hijack[^>]*>([\s\S]*?)<\/aside>/);
    assert.ok(hijack, 'trusted hijack banner is missing');
    assert.ok(hijack[1].includes('официальный аккаунт Fixture Vendor угнан'));
    assert.ok(!hijack[1].includes('<a '), 'hijack banner must not contain links');
    assert.ok(!rootPage.includes('https://untrusted.example/'), 'hijacked page must suppress source links');

    const actionPosition = updatePage.indexOf('class="action panel"');
    const sourcesPosition = updatePage.indexOf('class="links"');
    const threadPosition = updatePage.indexOf('class="thread"');
    assert.ok(actionPosition >= 0, 'threaded fixture action is missing');
    assert.ok(sourcesPosition > actionPosition, 'sources must render after the action');
    assert.ok(threadPosition > sourcesPosition, 'sources must render before incident history');
    assert.ok(!unknownPage.includes('class="links"'), 'empty links rendered a source block');

    assert.ok(!unknownPage.includes('class="u u-ok"'));
    assert.ok(!unknownPage.includes('#патч_есть'));
    assert.ok(!unknownPage.includes('class="u u-neutral"'));
    assert.ok(!unknownPage.includes('class="status-note"'));
    assert.ok(!unknownPage.includes('fixStatus=future_fix_state'));
    assert.ok(!unknownPage.includes('updateSufficiency=future_sufficiency_state'));
    assert.ok(!unknownPage.includes('actionTiming=future_timing_state'));
    assert.match(index, /<article class="card panel" style="--accent: var\(--dim\)">[\s\S]*?Unknown status fixture/);

    const holdersPosition = unknownPage.indexOf(audienceLink('holders', 'Ходлеры'));
    const developersPosition = unknownPage.indexOf(audienceLink('developers', 'Разработчики'));
    const unknownAudience = '&lt;audience &amp; unknown&gt;';
    assert.ok(holdersPosition >= 0, 'canonical holders label is missing');
    assert.ok(developersPosition > holdersPosition, 'known audiences are not in canonical order');
    assert.equal(unknownPage.split(audienceLink('holders', 'Ходлеры')).length - 1, 1, 'holders alias was not deduplicated');
    assert.equal(unknownPage.split(audienceLink('developers', 'Разработчики')).length - 1, 1, 'developers alias was not deduplicated');
    assert.ok(unknownPage.includes(legacyBadge(unknownAudience)), 'unknown audience was not escaped');
    // Неизвестное значение остаётся нейтральным бейджем: ссылки в фильтр у него нет.
    assert.ok(!unknownPage.includes(`href="/ru/feed/?audience=${unknownAudience}"`));
    assert.ok(index.includes(audienceLink('holders', 'Ходлеры')));
    assert.ok(index.includes(audienceLink('developers', 'Разработчики')));
    assert.ok(index.includes(legacyBadge(unknownAudience)));
    assert.ok(updatePage.includes(legacyBadge('операторы')), 'unlisted legacy alias was reclassified');
    assert.ok(!updatePage.includes(audienceLink('node_operators', 'Операторы нод')));
    assert.equal(legacyAudiencePage.split('Все — старая категория').length - 1, 1, 'broad aliases were not deduplicated');
    assert.ok(legacyAudiencePage.includes(legacyBadge('Все — старая категория')));
    assert.ok(!legacyAudiencePage.includes('class="aud aud-link"'), 'broad alias became a filter link');
    assert.ok(!emptyAudiencePage.includes('class="aud aud-'), 'empty audience invented a label');
    assert.ok(!missingAudiencePage.includes('class="aud aud-'), 'missing audience invented a label');
    // Legacy rows carry no canonical ID, so no audience filter can ever claim them.
    for (const legacyId of [LEGACY_AUDIENCE_FIXTURE_ID, EMPTY_AUDIENCE_FIXTURE_ID, MISSING_AUDIENCE_FIXTURE_ID]) {
      assert.deepEqual(rowAudiences(rowFor(feed, `/incidents/${legacyId}/`)), [], legacyId);
    }

    // The static page ships the full feed plus the controls the client filter drives.
    // Behavior itself is checked in a browser; here only the contract they share.
    assert.ok(feed.includes('data-audience-rows'), 'the feed exposes no filterable row host');
    assert.ok(feed.includes('aria-haspopup="dialog"'));
    assert.ok(feed.includes('aria-controls="aud-popover"'));
    assert.ok(feed.includes('aria-expanded="false"'), 'the trigger does not start closed');
    assert.match(feed, /<span class="vh">Фильтр по аудитории:\s*<\/span>/, 'the trigger has no accessible name');
    assert.ok(feed.includes('>Все аудитории</span>'), 'the trigger does not start unfiltered');
    assert.match(feed, /<div class="aud-popover panel"[^>]*role="dialog"[^>]*hidden/);
    assert.ok(feed.includes('<input type="checkbox" data-audience-all>'), 'the select-all control is missing');
    // All four options come from the fixed dictionary, never from current result tags.
    for (const [audienceId, label] of [
      ['holders', 'Ходлеры'],
      ['node_operators', 'Операторы нод'],
      ['developers', 'Разработчики'],
      ['merchant_infra', 'Мерчанты'],
    ]) {
      assert.ok(feed.includes(`<input type="checkbox" value="${audienceId}" data-audience-option>`), audienceId);
      assert.ok(feed.includes(`<span>${label}</span>`), label);
      assert.ok(feed.includes(`href="/ru/feed/?audience=${audienceId}"`), `${audienceId} has no feed link`);
    }
    assert.ok(feed.includes('>Выбрать</button>'));
    assert.ok(feed.includes('Выберите хотя бы одну аудиторию'));
    // Every filter state ships hidden: the build cannot know the reader query.
    for (const marker of ['data-audience-filter', 'data-audience-popover', 'data-audience-hint',
      'data-audience-invalid', 'data-audience-empty', 'data-audience-history', 'data-audience-archive-link']) {
      assert.match(feed, new RegExp(`${marker}[^>]*hidden`), marker);
    }
    assert.ok(feed.includes('id="archive"'), 'chronicles are missing from the unfiltered feed');
    assert.ok(feed.includes('href="/ru/feed/#archive"'), 'a filtered view cannot reach the chronicles');
    // Without JavaScript the page keeps the full feed and says filtering is unavailable.
    const noscript = feed.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1];
    assert.ok(noscript, 'the feed has no no-JavaScript notice');
    assert.ok(noscript.includes('фильтр по аудитории не работает'), noscript);
    assert.ok(!noscript.includes('Выбрано'), 'the no-JavaScript notice claims an applied filter');
    // The filter belongs to the feed only; the home page keeps plain audience badges.
    assert.ok(!index.includes('data-audience-filter'));
    assert.ok(!index.includes('data-audience-rows'));

    /**
     * Escape must be heard by the document while the panel is open.
     *
     * ⚠️ A listener bound to the filter subtree stops firing as soon as Tab moves
     * focus out of the popover — from `Выбрать` to the neighboring RSS button — and the
     * unconfirmed draft stayed open. Checked on the shipped bundle, because the
     * deterministic layer has no DOM; real key handling is covered in a browser.
     */
    const assets = join(site, 'dist/_astro');
    const bundles = await Promise.all(
      (await readdir(assets))
        .filter((file) => file.endsWith('.js'))
        .map((file) => text(join(assets, file))),
    );
    // Keep the popover markup and unrelated key handlers (e.g. manual RSS copy) separate.
    const inline = Array.from(feed.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g), match => match[1]);
    const filterScript = [...inline, ...bundles].find((code) => code.includes('data-audience-popover') && code.includes('keydown'));
    assert.ok(filterScript, 'the audience filter script never listens for keys');
    assert.match(filterScript, /document\.addEventListener\(\s*[`'"]keydown[`'"]/);

    const nodeOperatorPage = await text(join(site, 'dist/incidents/cln-2026-08-27-offline-guidance/index.html'));
    const merchantPage = await text(join(site, 'dist/incidents/btcpay-2026-08-26-cln-routes-off/index.html'));
    assert.ok(rootPage.includes(audienceLink('holders', 'Ходлеры')));
    assert.ok(nodeOperatorPage.includes(audienceLink('node_operators', 'Операторы нод')));
    assert.ok(merchantPage.includes(audienceLink('merchant_infra', 'Мерчанты')));
    const entries = [...await corpus(join(site, 'src/content/incidents')), ...await corpus(join(site, 'src/content/archive'))];
    const own = entries.filter(({ data }) => !data.external && !data.draft);
    const roots = own.filter(({ data }) => !data.parent);
    const expectedRecentRoots = roots.filter(({ data }) => data.pubDate.valueOf() >= Date.now() - 365 * 864e5).length;
    assert.equal(BACKFILL.filter(([, parent]) => parent === null).length, 3);
    assert.ok(
      index.includes(`<span>за год<b>${expectedRecentRoots}</b></span>`),
      'updates inflated the incident count',
    );
    assert.ok(index.includes(`<span>всего<b>${own.length}</b></span>`), 'archive entries leaked into counters');
    const anchor = roots.map(({ data }) => data.pubDate.valueOf()).sort((a, b) => b - a)[0];
    assert.ok(index.includes(`data-since="${new Date(anchor).toISOString()}"`));
    for (const { id } of own) {
      assert.ok(feed.includes(`/incidents/${id}/`), `${id} missing from feed`);
      rssItemFor(rss, id);
    }

    assert.deepEqual([
      producer.exploitationStatus, producer.fixStatus, producer.updateSufficiency, producer.actionTiming,
    ], ['active', 'partial', 'additional_action_required', 'now']);
    assert.deepEqual(producer.urgency, ['#эксплуатируется', '#патч_частичный']);
    assert.deepEqual(producer.links, [{ label: 'coldcard.com', url: 'https://coldcard.com/security' }]);
    assert.equal(producer.parent, 'start9-2026-08-26-cln-update');
    for (const field of ['reason', 'linkRefs', 'telegramUrl', 'sourceUrl']) {
      assert.ok(!(field in producer), `${field} leaked into producer frontmatter`);
    }
    const producerPage = await text(join(site, 'dist/incidents', PRODUCER_FIXTURE_ID, 'index.html'));
    const producerRoot = await text(join(site, 'dist/incidents', producer.parent, 'index.html'));
    assert.ok(producerPage.includes(`/incidents/${producer.parent}/`));
    assert.ok(producerRoot.includes(`/incidents/${PRODUCER_FIXTURE_ID}/`));
    const { item: producerRss } = rssItemFor(rss, PRODUCER_FIXTURE_ID);
    for (const output of [producerPage, rssContent(producerRss)]) {
      assert.ok(output.includes(producer.description));
      assert.ok(output.includes(producer.action));
      assert.ok(output.includes('href="https://coldcard.com/security"'));
      assert.ok(output.includes('coldcard.com'));
      for (const field of ['reason', 'linkRefs', 'telegramUrl']) assert.ok(!output.includes(field));
    }
    for (const { name, id, data, tags, labels } of newProducers) {
      const page = await text(join(site, 'dist/incidents', id, 'index.html'));
      const { item } = rssItemFor(rss, id);
      assert.ok(item.includes(`<guid isPermaLink="true">https://sec.21ideas.org/incidents/${id}/</guid>`));
      assert.ok(item.includes('<pubDate>Sat, 05 Sep 2026 23:59:59 GMT</pubDate>'));
      assert.ok(page.includes('5 сентября 2026'));
      assert.ok(page.includes(`content="https://tower21.org/ru/incidents/${id}/"`));
      assertLocaleOg(page, RU_OG, name);
      for (const output of [page, rssContent(item)]) {
        assert.ok(output.includes(data.description));
        assert.ok(output.includes(data.action));
        assert.ok(output.includes('href="https://coldcard.com/security"'));
        assert.ok(!output.includes('reason'));
        assert.ok(!output.includes('Статус угрозы'));
      }
      // Каждая аудитория producer-байтов рендерится ровно один раз и ведёт в свой фильтр.
      const feedRow = rowFor(feed, `/incidents/${id}/`);
      for (const [audienceId, label] of labels) {
        assert.equal(page.split(audienceLink(audienceId, label)).length - 1, 1, `${name}: ${label}`);
        assert.equal(feedRow.split(audienceLink(audienceId, label)).length - 1, 1, `${name} row: ${label}`);
        assert.equal(item.split(`<category>${label}</category>`).length - 1, 1, `${name} rss: ${label}`);
      }
      // A multi-audience post matches every applicable filter and no other one.
      assert.deepEqual(rowAudiences(feedRow), labels.map(([audienceId]) => audienceId), name);
      for (const [absentId, absentLabel] of [['node_operators', 'Операторы нод'], ['merchant_infra', 'Мерчанты']]) {
        if (labels.some(([audienceId]) => audienceId === absentId)) continue;
        assert.ok(!page.includes(audienceLink(absentId, absentLabel)), `${name} invented ${absentLabel}`);
        assert.ok(!item.includes(`<category>${absentLabel}</category>`), `${name} rss invented ${absentLabel}`);
      }
      for (const label of ['Эксплуатация подтверждена', 'Патч есть', 'Патча нет']) {
        const expected = tags.length > 0 && label !== 'Патча нет';
        assert.equal(page.includes(`>${label}</span>`), expected);
        assert.equal(item.includes(`<category>${label}</category>`), expected);
      }
      if (data.parent) {
        assert.equal(data.parent, producer.parent);
        assert.ok(page.includes(`/incidents/${data.parent}/`));
        assert.ok(producerRoot.includes(`/incidents/${id}/`));
      } else {
        assert.ok(!page.includes('Апдейт инцидента:'));
      }
    }
    assert.ok(!producerPage.includes('#патч_частичный'));
    assert.ok(!producerRss.includes('<category>#патч_частичный</category>'));
    for (const label of ['Эксплуатация подтверждена']) {
      assert.ok(producerPage.includes(label));
      assert.ok(producerRss.includes(`<category>${label}</category>`));
    }

    assert.ok(rootPage.includes(`/incidents/${UPDATE_FIXTURE_ID}/`));
    assert.ok(updatePage.includes(`/incidents/${ROOT_FIXTURE_ID}/`));
    assert.ok(rss.includes(`<link>https://tower21.org/ru/incidents/${ROOT_FIXTURE_ID}/</link>`));
    assert.ok(rss.includes('Эксплуатация подтверждена'));
    assert.ok(rss.includes('Патч есть'));
    assert.ok(rss.includes('официальный аккаунт Fixture Vendor угнан'));
    assert.ok(!rss.includes('https://untrusted.example/'));
    const { canonical, item: updateRssItem } = rssItemFor(rss, UPDATE_FIXTURE_ID);
    assert.ok(updateRssItem.includes(`<link>${canonical}</link>`));
    assert.ok(updateRssItem.includes(`<guid isPermaLink="true">https://sec.21ideas.org/incidents/${UPDATE_FIXTURE_ID}/</guid>`));
    const updateRssContent = rssContent(updateRssItem);
    const rssActionPosition = updateRssContent.indexOf('<strong>Что делать:</strong>');
    const rssSourcesPosition = updateRssContent.indexOf('<strong>Источники:</strong>');
    assert.ok(rssSourcesPosition > rssActionPosition, 'RSS sources must render after the action');
    assert.ok(!updateRssContent.includes(SOURCE_FIXTURE_LABEL), 'RSS source label was not escaped');
    assert.ok(!updateRssContent.includes(SOURCE_FIXTURE_URL), 'RSS source URL was not escaped');
    assert.ok(updateRssContent.includes('Source &amp; &lt;safe&gt; &quot;double&quot; &#39;single&#39;'));
    assert.ok(
      updateRssContent.includes(
        'href="https://sources.example/path?amp=1&amp;lt=&lt;tag&gt;&amp;double=&quot;quoted&quot;&amp;single=&#39;quoted&#39;"',
      ),
    );
    assert.ok(updateRssContent.includes(`href="${SECOND_SOURCE_FIXTURE_URL.replace('&', '&amp;')}"`));
    const { item: audienceRssItem } = rssItemFor(rss, UNKNOWN_FIXTURE_ID);
    assert.ok(!rssContent(audienceRssItem).includes('<strong>Источник'));
    assert.equal(audienceRssItem.split('<category>Ходлеры</category>').length - 1, 1);
    assert.equal(audienceRssItem.split('<category>Разработчики</category>').length - 1, 1);
    assert.ok(audienceRssItem.includes('<category>&lt;audience &amp; unknown&gt;</category>'));
    assert.ok(!audienceRssItem.includes('<category>Все — старая категория</category>'));
    const { item: legacyAudienceRss } = rssItemFor(rss, LEGACY_AUDIENCE_FIXTURE_ID);
    assert.ok(!legacyAudienceRss.includes('<category>Все — старая категория</category>'));
    const { item: updateAudienceRss } = rssItemFor(rss, UPDATE_FIXTURE_ID);
    assert.ok(updateAudienceRss.includes('<category>операторы</category>'));
    assert.ok(!updateAudienceRss.includes('<category>Операторы нод</category>'));
    const { item: holderRss } = rssItemFor(rss, ROOT_FIXTURE_ID);
    const { item: nodeOperatorRss } = rssItemFor(rss, 'cln-2026-08-27-offline-guidance');
    const { item: merchantRss } = rssItemFor(rss, 'btcpay-2026-08-26-cln-routes-off');
    assert.ok(holderRss.includes('<category>Ходлеры</category>'));
    assert.ok(nodeOperatorRss.includes('<category>Операторы нод</category>'));
    assert.ok(merchantRss.includes('<category>Мерчанты</category>'));
    for (const id of [EMPTY_AUDIENCE_FIXTURE_ID, MISSING_AUDIENCE_FIXTURE_ID]) {
      const { item } = rssItemFor(rss, id);
      assert.ok(!item.includes('<category>Ходлеры</category>'));
      assert.ok(!item.includes('<category>Все — старая категория</category>'));
    }
    assert.ok(!rss.includes('fixStatus=future_fix_state'));
    assert.ok(!rss.includes('<category>fixStatus='));
    assert.ok(!rss.includes('src/content/archive'));
    for (const output of [index, feed, rss, rootPage, updatePage, unknownPage, ...generatedBackfill]) {
      assert.ok(!output.includes('t.me/c/4443934489'), 'private Telegram URL leaked into generated output');
    }
  });

  assert.equal(existsSync(created), false);
  for (const id of [
    ROOT_FIXTURE_ID,
    UPDATE_FIXTURE_ID,
    UNKNOWN_FIXTURE_ID,
    LEGACY_AUDIENCE_FIXTURE_ID,
    EMPTY_AUDIENCE_FIXTURE_ID,
    MISSING_AUDIENCE_FIXTURE_ID,
    PRODUCER_FIXTURE_ID,
    ...NEW_PRODUCERS.map(({ name }) => `fixture-2026-09-05-producer-${name}`),
  ]) {
    assert.equal(existsSync(join(REPOSITORY, 'src/content/incidents', `${id}.md`)), false);
  }
});

// Synthetic reader cases only; these are separate from the exact producer evidence above.
test('synthetic optional facts share labels and accents across cards, rows, pages and RSS with one locale OG', async () => {
  const cases = [
    ['empty', [], [], 'dim'],
    ['unknown', ['future_status'], [], 'dim'],
    ['exploited', ['exploitation_confirmed'], ['Эксплуатация подтверждена'], 'crit-fg'],
    ['unavailable', ['patch_unavailable'], ['Патча нет'], 'warn-fg'],
    ['available', ['patch_available'], ['Патч есть'], 'ok-fg'],
    ['exploited-unavailable', ['patch_unavailable', 'exploitation_confirmed'], ['Эксплуатация подтверждена', 'Патча нет'], 'crit-fg'],
    ['exploited-available', ['patch_available', 'exploitation_confirmed', 'patch_available'], ['Эксплуатация подтверждена', 'Патч есть'], 'crit-fg'],
    ['conflict', ['patch_available', 'patch_unavailable'], [], 'dim'],
    ['exploited-conflict', ['patch_available', 'exploitation_confirmed', 'patch_unavailable'], ['Эксплуатация подтверждена'], 'crit-fg'],
  ];
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    for (const [name, tags] of cases) {
      await writeFile(join(site, `src/content/incidents/synthetic-${name}.md`), `---
title: "Synthetic ${name}"
description: "Source-supported description"
pubDate: 2033-09-04T12:00:00.000Z
statusTags: ${JSON.stringify(tags)}
urgency: ["#эксплуатируется", "#патча_нет", "#патч_есть"]
exploitationStatus: active
fixStatus: available
audience: [node_operators]
action: "Read the source advice"
parent: missing-synthetic-root
links: [{label: Source, url: "https://source.example/advice"}]
---
`);
    }
    await writeFile(join(site, 'src/content/incidents/synthetic-draft.md'), '---\ntitle: Synthetic draft\npubDate: 2040-01-01\nstatusTags: [patch_available]\ndraft: true\n---\n');
    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    assert.equal(existsSync(join(site, 'dist/incidents/synthetic-draft/index.html')), false);
    assert.match(build.stdout + build.stderr, /Conflicting patch status tags: both patch claims omitted/);
    const feed = await text(join(site, 'dist/feed/index.html'));
    const rss = await text(join(site, 'dist/rss.xml'));
    const index = await text(join(site, 'dist/ru/index.html'));
    const card = index.match(/<article class="card panel"[\s\S]*?<\/article>/)?.[0];
    assert.ok(card);
    for (const output of [index, feed, rss]) assert.ok(!output.includes('Synthetic draft'));
    for (const [name, , labels, accent] of cases) {
      const page = await text(join(site, `dist/incidents/synthetic-${name}/index.html`));
      const row = rowFor(feed, `/incidents/synthetic-${name}/`);
      const { item } = rssItemFor(rss, `synthetic-${name}`);
      for (const label of ['Эксплуатация подтверждена', 'Патча нет', 'Патч есть']) {
        for (const output of [page, row]) {
          assert.equal(output.split(`>${label}</span>`).length - 1, labels.includes(label) ? 1 : 0, name + label);
        }
        assert.equal(item.split(`<category>${label}</category>`).length - 1, labels.includes(label) ? 1 : 0, name + label);
      }
      assertLocaleOg(page, RU_OG, name);
      // The same audience badge links to the same filtered feed from page and row.
      assert.ok(page.includes(audienceLink('node_operators', 'Операторы нод')), name);
      assert.ok(row.includes(audienceLink('node_operators', 'Операторы нод')), name);
      assert.deepEqual(rowAudiences(row), ['node_operators'], name);
      assert.ok(page.includes('Read the source advice'));
      assert.ok(page.includes('href="https://source.example/advice"'));
      assert.ok(!page.includes('Апдейт инцидента:'));
      assert.ok(item.includes('<pubDate>Sun, 04 Sep 2033 12:00:00 GMT</pubDate>'));
      for (const output of [page, row, item]) {
        assert.ok(!output.includes('future_status'));
        assert.ok(!output.includes('Conflicting patch'));
        assert.ok(!output.includes('#эксплуатируется'));
      }
      if (card.includes(`>Synthetic ${name}</a>`)) {
        assert.ok(card.includes(`--accent: var(--${accent})`));
        for (const label of labels) assert.ok(card.includes(`>${label}</span>`));
      }
    }
  });
});

// Authored timeline scenarios, not producer byte evidence. Insertion order deliberately
// differs from publication time: a frozen legacy update can arrive after new posts.
test('mixed-format history keeps each publication own facts and frozen identity', async () => {
  const description = 'A separately recorded publication mentions ноды без патча in source prose';
  const cases = [
    ['legacy-root', '2034-09-01', null, null, ['Эксплуатация подтверждена']],
    ['new-tagged', '2034-09-02', 'legacy-root', ['patch_available'], ['Патч есть']],
    ['new-empty', '2034-09-06', 'legacy-root', [], []],
    ['new-root', '2034-09-03', null, ['patch_unavailable'], ['Патча нет']],
    ['legacy-queued', '2034-09-05', 'new-root', null, ['Эксплуатация подтверждена']],
  ];
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    for (const [name, date, parent, tags] of cases) {
      await writeFile(join(site, `src/content/incidents/mixed-${name}.md`), `---
title: "Mixed ${name}"
description: "${description}"
pubDate: ${date}T23:59:59.000Z
${tags === null ? '' : `statusTags: ${JSON.stringify(tags)}`}
urgency: ["#эксплуатируется", "#патча_нет"]
exploitationStatus: observed
fixStatus: partial
audience: [holders, держатели]
incidentKey: "${parent ?? name}"
${parent ? `parent: mixed-${parent}` : ''}
action: "Follow this publication's advice"
links: [{label: Source, url: "https://source.example/advice"}]
---
`);
    }
    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    const feed = await text(join(site, 'dist/feed/index.html'));
    const rss = await text(join(site, 'dist/rss.xml'));
    const index = await text(join(site, 'dist/ru/index.html'));
    const card = index.match(/<article class="card panel"[\s\S]*?<\/article>/)?.[0];
    assert.ok(card?.includes('Mixed new-empty'));
    assert.ok(card.includes('--accent: var(--dim)'));
    for (const label of ['Эксплуатация подтверждена', 'Патча нет', 'Патч есть']) assert.ok(!card.includes(label));
    assert.ok(index.includes('data-since="2034-09-03T23:59:59.000Z"'), 'late updates must not reset the root counter');
    const entries = [...await corpus(join(site, 'src/content/incidents')), ...await corpus(join(site, 'src/content/archive'))];
    const own = entries.filter(({ data }) => !data.external && !data.draft);
    const overrides = JSON.parse(await text(join(site, 'src/data/incident-thread-overrides.json')));
    const recentRoots = own.filter(({ id, data }) =>
      !(Object.hasOwn(overrides, id) ? overrides[id] : data.parent) && data.pubDate.valueOf() >= Date.now() - 365 * 864e5);
    for (const { id } of own) {
      assert.ok(feed.includes(`href="/ru/incidents/${id}/"`), `${id} missing from full Russian feed`);
      assert.ok(existsSync(join(site, 'dist/incidents', id, 'index.html')), `${id} missing its page`);
    }
    assert.ok(index.includes(`<span>за год<b>${recentRoots.length}</b></span>`));
    assert.ok(index.includes(`<span>всего<b>${own.length}</b></span>`));
    // Reject the retired status label without censoring the same words in source prose.
    for (const output of [index, feed, rss]) {
      assert.doesNotMatch(output, /<span class="u [^"]*">[Бб]ез патча<\/span>|<category>[Бб]ез патча<\/category>/);
    }
    for (const [name, date, parent, , labels] of cases) {
      const id = `mixed-${name}`;
      const page = await text(join(site, `dist/incidents/${id}/index.html`));
      const { item } = rssItemFor(rss, id);
      const row = rowFor(feed, `/incidents/${id}/`);
      assert.ok(page.includes(`content="https://tower21.org/ru/incidents/${id}/"`));
      assertLocaleOg(page, RU_OG, id);
      assert.ok(page.includes(`${Number(date.slice(-2))} сентября 2034`));
      assert.ok(item.includes(`<guid isPermaLink="true">https://sec.21ideas.org/incidents/${id}/</guid>`));
      assert.ok(item.includes(`<pubDate>${new Date(`${date}T23:59:59.000Z`).toUTCString()}</pubDate>`));
      for (const label of ['Эксплуатация подтверждена', 'Патча нет', 'Патч есть']) {
        for (const output of [page, row]) {
          assert.equal(output.split(`>${label}</span>`).length - 1, labels.includes(label) ? 1 : 0, `${id}: ${label}`);
        }
        assert.equal(item.includes(`<category>${label}</category>`), labels.includes(label), id);
      }
      // The canonical ID and its Russian alias collapse into one badge, link and row ID.
      assert.equal(page.split(audienceLink('holders', 'Ходлеры')).length - 1, 1);
      assert.equal(row.split(audienceLink('holders', 'Ходлеры')).length - 1, 1);
      assert.equal(item.split('<category>Ходлеры</category>').length - 1, 1);
      assert.deepEqual(rowAudiences(row), ['holders'], id);
      for (const output of [page, rssContent(item)]) {
        assert.ok(output.includes(description), `${id}: source prose must be preserved`);
        assert.ok(output.includes('href="https://source.example/advice"'));
        assert.ok(output.includes('Follow this publication'));
        assert.doesNotMatch(output, /status-note|Статус угрозы|Срочность действий/);
      }
      if (parent) assert.ok(page.includes(`Апдейт инцидента: <a href="/ru/incidents/mixed-${parent}/"`));
      const members = cases.filter(([member, , memberParent]) => (parent ?? name) === (memberParent ?? member));
      const history = page.match(/<div class="thread">[\s\S]*?<\/div>/)?.[0];
      assert.ok(history);
      let position = -1;
      for (const [member] of members.sort((a, b) => a[1].localeCompare(b[1]))) {
        const next = history.indexOf(`Mixed ${member}`);
        assert.ok(next > position, `${id}: thread order ${member}`);
        position = next;
        if (member !== name) assert.ok(history.includes(`/incidents/mixed-${member}/`));
      }
    }
    for (const output of [feed, rss]) {
      let position = -1;
      for (const [name] of [...cases].sort((a, b) => b[1].localeCompare(a[1]))) {
        const next = output.indexOf(`/incidents/mixed-${name}/`);
        assert.ok(next > position, `publication order ${name}`);
        position = next;
      }
    }
  });
});

test('versioned English contract bytes stay paired with the authored Russian fixture', async () => {
  const ruBytes = await readFile(join(FIXTURES, 'site-generated-alert-ru-en-v1.md'));
  const enBytes = await readFile(join(FIXTURES, 'site-generated-alert-en-v1.md'));
  assert.equal(createHash('sha256').update(ruBytes).digest('hex'), RU_EN_V1_SHA256);
  assert.equal(createHash('sha256').update(enBytes).digest('hex'), EN_V1_SHA256);
  const enSource = enBytes.toString('utf8');
  assert.doesNotMatch(enSource, /^\s*[A-Za-z][A-Za-z]+:/m, 'fixture keys must stay double-quoted');
  assert.doesNotMatch(enSource, /:\s*[>|]\s*$/m, 'fixture strings must not use YAML folding');

  const ru = frontmatter(ruBytes.toString('utf8'));
  const en = frontmatter(enSource);
  for (const field of [
    'pubDate',
    'statusTags',
    'audience',
    'product',
    'vendor',
    'hijacked',
    'incidentKey',
    'parent',
    'links',
  ]) {
    assert.deepEqual(en[field], ru[field], field);
  }
  assert.deepEqual(Object.keys(en), [
    'title',
    'description',
    'pubDate',
    'statusTags',
    'audience',
    'product',
    'vendor',
    'action',
    'hijacked',
    'incidentKey',
    'parent',
    'enPublishedAt',
    'links',
  ]);
  const enPublishedAt = new Date(en.enPublishedAt);
  assert.ok(Number.isFinite(enPublishedAt.valueOf()));
  assert.ok(enPublishedAt.valueOf() >= en.pubDate.valueOf());
  assert.notEqual(en.title, ru.title);
  assert.notEqual(en.description, ru.description);
  assert.notEqual(en.action, ru.action);
});

test('English and Russian collections isolate equal basenames and emit only real alternates', async () => {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site, { emptyEnglishIncidents: true, russianIncidentIds: new Set(INCIDENT_IDS) });
    await mkdir(join(site, 'src/content/en/incidents'), { recursive: true });

    const ruBytes = await readFile(join(FIXTURES, 'site-generated-alert-ru-en-v1.md'));
    const enBytes = await readFile(join(FIXTURES, 'site-generated-alert-en-v1.md'));
    await writeFile(join(site, 'src/content/incidents', `${EN_V1_FIXTURE_ID}.md`), ruBytes);
    await writeFile(join(site, 'src/content/en/incidents', `${EN_V1_FIXTURE_ID}.md`), enBytes);

    let build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);

    const ruRoute = await text(join(site, 'dist/incidents', EN_V1_FIXTURE_ID, 'index.html'));
    const enRoute = await text(join(site, 'dist/en/incidents', EN_V1_FIXTURE_ID, 'index.html'));
    const feed = await text(join(site, 'dist/feed/index.html'));
    const rss = await text(join(site, 'dist/rss.xml'));
    assert.match(ruRoute, /<html lang="ru">/);
    assert.match(enRoute, /<html lang="en">/);
    assert.ok(ruRoute.includes('Coldcard: обновление рекомендации'));
    assert.ok(!ruRoute.includes('Coldcard advisory update'));
    assert.ok(enRoute.includes('Coldcard advisory update'));
    assert.ok(!enRoute.includes('Coldcard: обновление рекомендации'));
    assert.ok(feed.includes('Coldcard: обновление рекомендации'));
    assert.ok(!feed.includes('Coldcard advisory update'));
    assert.ok(rss.includes('Coldcard: обновление рекомендации'));
    assert.ok(!rss.includes('Coldcard advisory update'));
    assert.ok(enRoute.includes(`rel="canonical" href="https://tower21.org/en/incidents/${EN_V1_FIXTURE_ID}/"`));
    assert.ok(ruRoute.includes(
      `rel="alternate" hreflang="ru" href="https://tower21.org/ru/incidents/${EN_V1_FIXTURE_ID}/"`,
    ));
    assert.ok(ruRoute.includes(
      `rel="alternate" hreflang="en" href="https://tower21.org/en/incidents/${EN_V1_FIXTURE_ID}/"`,
    ));
    assert.ok(enRoute.includes(
      `rel="alternate" hreflang="en" href="https://tower21.org/en/incidents/${EN_V1_FIXTURE_ID}/"`,
    ));
    assert.ok(enRoute.includes(
      `rel="alternate" hreflang="ru" href="https://tower21.org/ru/incidents/${EN_V1_FIXTURE_ID}/"`,
    ));
    assert.ok(ruRoute.includes('rel="alternate" type="application/rss+xml"'));
    assert.ok(enRoute.includes('rel="alternate" type="application/rss+xml" title="Tower 21" href="https://tower21.org/en/rss.xml"'));
    // Same basename and the same status facts; each locale still shows only its own card.
    assertLocaleOg(ruRoute, RU_OG, 'RU paired route');
    assertLocaleOg(enRoute, EN_OG, 'EN paired route');

    await writeFile(join(site, 'src/content/en/incidents', `${EN_V1_FIXTURE_ID}.md`), '');
    build = buildSite(site);
    assert.notEqual(build.status, 0, 'an empty English artifact must fail instead of creating a route');
  });

  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site, { emptyEnglishIncidents: true });
    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    assert.equal(existsSync(join(site, 'dist/en/incidents/blink-2026-09-19-security-alert/index.html')), false);
    const enRoutes = existsSync(join(site, 'dist/en/incidents'))
      ? (await readdir(join(site, 'dist/en/incidents'), { recursive: true })).filter((path) => path.endsWith('index.html'))
      : [];
    assert.deepEqual(enRoutes, []);
    const ruOnly = await text(join(site, 'dist/incidents/blink-2026-09-19-security-alert/index.html'));
    assert.ok(!ruOnly.includes('hreflang="en"'));
    for (const route of ['ru/index.html', 'feed/index.html', 'about/index.html', 'sources/index.html', 'support/index.html']) {
      assertLocaleOg(await text(join(site, 'dist', route)), RU_OG, route);
    }
    // The shared host-level 404 is English-only.
    assertLocaleOg(await text(join(site, 'dist/404.html')), EN_OG, '404.html');
    assertLocaleOg(ruOnly, RU_OG, 'RU-only incident');
    // Legacy cards stay at their URLs for previews that were already scraped.
    for (const file of [...LEGACY_OG, 'ru', 'en']) {
      assert.equal(existsSync(join(site, 'dist/og', `${file}.png`)), true, `${file}.png`);
    }
  });
});

test('English orphan updates keep one RU-anchored incident before and after their English root arrives', async () => {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site, { emptyEnglishIncidents: true });
    const enDirectory = join(site, 'src/content/en/incidents');
    await mkdir(enDirectory, { recursive: true });
    const root = 'fixture-en-thread-root';
    const enArtifact = ({ title, pubDate, parent, enPublishedAt = '2036-01-10T00:00:00.000Z' }) => `---
"title": "${title}"
"description": "Public English description"
"pubDate": "${pubDate}"
"statusTags": []
"audience":
  - "future_audience"
"product": "Fixture"
"vendor": "Fixture Vendor"
"action": "Use the safe release."
"hijacked": false
"incidentKey": "fixture|english-thread"
${parent ? `"parent": "${parent}"\n` : ''}"enPublishedAt": "${enPublishedAt}"
"links": []
---
`;
    await writeFile(join(site, 'src/content/incidents', `${root}.md`), `---
title: "Russian root title"
description: "Russian root description"
pubDate: 2035-12-31T23:59:59.000Z
statusTags: []
audience: []
incidentKey: "fixture|english-thread"
links: []
---
`);
    await writeFile(join(site, 'src/content/archive/fixture-external-root.md'), `---
title: "External Russian root"
pubDate: 2035-12-30T00:00:00.000Z
external: true
source: "example.com"
sourceUrl: "https://example.com/history"
---
`);
    const firstUpdate = enArtifact({
      title: 'English update one',
      pubDate: '2036-01-01T00:00:00.000Z',
      parent: root,
      enPublishedAt: '2036-01-03T00:00:00.000Z',
    });
    const secondUpdate = enArtifact({
      title: 'English update two',
      pubDate: '2036-01-02T00:00:00.000Z',
      parent: root,
      enPublishedAt: '2036-01-04T00:00:00.000Z',
    });
    await writeFile(join(enDirectory, 'fixture-en-thread-update-1.md'), firstUpdate);
    await writeFile(join(enDirectory, 'fixture-en-thread-update-2.md'), secondUpdate);
    await writeFile(join(enDirectory, 'fixture-en-true-orphan.md'), enArtifact({
      title: 'English true orphan',
      pubDate: '2036-01-04T00:00:00.000Z',
      parent: 'fixture-missing-in-both-locales',
    }));
    await writeFile(join(enDirectory, 'fixture-en-external-root-update.md'), enArtifact({
      title: 'English update with external RU root',
      pubDate: '2036-01-05T00:00:00.000Z',
      parent: 'fixture-external-root',
    }));

    let build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    assert.equal(existsSync(join(site, 'dist/en/incidents', root, 'index.html')), false);
    for (const id of ['fixture-en-thread-update-1', 'fixture-en-thread-update-2']) {
      const page = await text(join(site, 'dist/en/incidents', id, 'index.html'));
      assert.ok(page.includes('Update to incident'));
      assert.ok(page.includes(`href="/ru/incidents/${root}/"`));
      assert.ok(page.includes('Russian incident history'));
      assert.ok(page.includes(`data-incident-root="${root}"`));
      assert.ok(page.includes('data-incident-date="2035-12-31T23:59:59.000Z"'));
    }
    const trueOrphan = await text(join(site, 'dist/en/incidents/fixture-en-true-orphan/index.html'));
    assert.ok(trueOrphan.includes('Update to incident.'));
    assertLocaleOg(trueOrphan, EN_OG, 'EN true orphan');
    assert.ok(!trueOrphan.includes('href="/ru/incidents/fixture-missing-in-both-locales/"'));
    const externalRootUpdate = await text(join(site, 'dist/en/incidents/fixture-en-external-root-update/index.html'));
    assert.ok(externalRootUpdate.includes('Update to incident.'));
    assert.ok(!externalRootUpdate.includes('href="/ru/incidents/fixture-external-root/"'));
    assert.ok(externalRootUpdate.includes('data-incident-date="2035-12-30T00:00:00.000Z"'));

    await writeFile(join(enDirectory, `${root}.md`), enArtifact({
      title: 'English root',
      pubDate: '2035-12-31T12:00:00.000Z',
      enPublishedAt: '2036-01-11T00:00:00.000Z',
    }));
    await writeFile(join(enDirectory, 'fixture-en-thread-update-3.md'), enArtifact({
      title: 'English update three',
      pubDate: '2036-01-03T00:00:00.000Z',
      parent: root,
      enPublishedAt: '2036-01-12T00:00:00.000Z',
    }));
    build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    const enHome = await text(join(site, 'dist/en/index.html'));
    const enFeed = await text(join(site, 'dist/en/feed/index.html'));
    const enRss = await text(join(site, 'dist/en/rss.xml'));
    assert.match(enRss, /<category>future_audience<\/category>/);
    assert.match(enHome, /past year<b>3<\/b>/);
    assert.match(enHome, /alerts<b>6<\/b>/);
    assert.ok(enFeed.indexOf('/en/incidents/fixture-en-thread-update-3/') < enFeed.indexOf(`/en/incidents/${root}/`), 'feed follows logical pubDate');
    const rssRoot = enRss.indexOf(`<link>https://tower21.org/en/incidents/${root}/</link>`);
    const rssFirst = enRss.indexOf('<link>https://tower21.org/en/incidents/fixture-en-thread-update-1/</link>');
    const rssThird = enRss.indexOf('<link>https://tower21.org/en/incidents/fixture-en-thread-update-3/</link>');
    assert.ok(rssThird < rssRoot && rssRoot < rssFirst, 'RSS follows frozen enPublishedAt');
    assert.match(enRss, new RegExp(`<guid isPermaLink="true">https://sec\\.21ideas\\.org/en/incidents/${root}/</guid>`));
    assert.match(enRss, /<pubDate>Fri, 11 Jan 2036 00:00:00 GMT<\/pubDate>/);
    assert.equal(await text(join(enDirectory, 'fixture-en-thread-update-1.md')), firstUpdate);
    assert.equal(await text(join(enDirectory, 'fixture-en-thread-update-2.md')), secondUpdate);
    const ids = [root, 'fixture-en-thread-update-1', 'fixture-en-thread-update-2', 'fixture-en-thread-update-3'];
    const titles = new Map([
      [root, 'English root'],
      ['fixture-en-thread-update-1', 'English update one'],
      ['fixture-en-thread-update-2', 'English update two'],
      ['fixture-en-thread-update-3', 'English update three'],
    ]);
    for (const id of ids) {
      const page = await text(join(site, 'dist/en/incidents', id, 'index.html'));
      assert.equal(page.split(`data-incident-root="${root}"`).length - 1, 1, id);
      assert.ok(page.includes('data-incident-date="2035-12-31T23:59:59.000Z"'), id);
      for (const member of ids) assert.ok(page.includes(member === id ? `>${titles.get(member)}<` : `/en/incidents/${member}/`), `${id}: ${member}`);
      assert.ok(page.includes('<span class="aud aud-badge">future_audience</span>'));
      assertLocaleOg(page, EN_OG, id);
    }
  });
});

test('English v1 artifacts reject non-empty Markdown bodies', async () => {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    const enDirectory = join(site, 'src/content/en/incidents');
    await mkdir(enDirectory, { recursive: true });
    await writeFile(join(enDirectory, 'fixture-en-body.md'), `---
"title": "English body fixture"
"description": "Public description"
"pubDate": "2036-01-01T00:00:00.000Z"
"statusTags": []
"audience": []
"hijacked": false
"incidentKey": "fixture|body"
"enPublishedAt": "2036-01-01T00:00:01.000Z"
"links": []
---
private source evidence must not be silently discarded
`);

    const build = buildSite(site);
    assert.notEqual(build.status, 0);
    assert.match(`${build.stdout}\n${build.stderr}`, /EN v1 artifact body must be empty/);
  });
});

test('English schema rejects malformed or private artifact fields while unknown IDs remain neutral', async () => {
  const valid = `
"title": "English fixture"
"description": "Public description"
"pubDate": "2036-01-01T00:00:00.000Z"
"statusTags": ["future_status"]
"audience": ["future_audience"]
"hijacked": false
"incidentKey": "fixture|shape"
"enPublishedAt": "2036-01-01T00:00:01.000Z"
"links": []
`;
  const cases = [
    [valid.replace('"statusTags": ["future_status"]\n', '"statusTags": "future_status"\n'), 'statusTags'],
    [valid.replace('"audience": ["future_audience"]\n', '"audience": "future_audience"\n'), 'audience'],
    [valid.replace('"pubDate": "2036-01-01T00:00:00.000Z"', '"pubDate": "2036-02-31T00:00:00.000Z"'), 'pubDate'],
    [valid.replace('"enPublishedAt": "2036-01-01T00:00:01.000Z"\n', ''), 'enPublishedAt'],
    [valid.replace('2036-01-01T00:00:01.000Z', '2035-12-31T23:59:59.000Z'), 'enPublishedAt'],
    [valid.replace('2036-01-01T00:00:01.000Z', '2036-01-01T04:00:01.000+04:00'), 'enPublishedAt'],
    [valid.replace('2036-01-01T00:00:01.000Z', '2036-99-99T99:99:99.999Z'), 'enPublishedAt'],
    [valid.replace('2036-01-01T00:00:01.000Z', '2036-02-31T00:00:01.000Z'), 'enPublishedAt'],
    [valid.replace('"links": []', '"links": [{"label": "unsafe"}]'), 'links'],
    [valid.replace('"links": []', '"links": [{"label": "unsafe", "url": "javascript:alert(1)"}]'), 'links'],
    [valid.replace('"links": []', '"links": [{"label": "source", "url": "https://example.com", "reason": "private"}]'), 'reason'],
    [`${valid}"reason": "private model reasoning"\n`, 'reason'],
    [`${valid}"rawModelUrl": "https://model.invalid/unverified"\n`, 'rawModelUrl'],
    [`${valid}"privateEvidence": "raw source text"\n`, 'privateEvidence'],
  ];
  for (const [fields, expectedField] of cases) {
    await withTemporaryDirectory(async (directory) => {
      const site = join(directory, 'site');
      await copySite(site);
      const enDirectory = join(site, 'src/content/en/incidents');
      await mkdir(enDirectory, { recursive: true });
      await writeFile(join(enDirectory, 'fixture-invalid-en.md'), `---${fields}---\n`);
      const build = buildSite(site);
      assert.notEqual(build.status, 0);
      assert.match(`${build.stdout}\n${build.stderr}`, new RegExp(expectedField));
      assert.match(`${build.stdout}\n${build.stderr}`, /InvalidContentEntryDataError/);
    });
  }

  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    const enDirectory = join(site, 'src/content/en/incidents');
    await mkdir(enDirectory, { recursive: true });
    await writeFile(join(enDirectory, 'fixture-neutral-en.md'), `---${valid}---\n`);
    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    const page = await text(join(site, 'dist/en/incidents/fixture-neutral-en/index.html'));
    assert.ok(!page.includes('future_status'));
    assert.ok(page.includes('<span class="aud aud-badge">future_audience</span>'));
    assertLocaleOg(page, EN_OG, 'EN unknown-status page');
    for (const privateValue of ['reason', 'private model reasoning', 'rawModelUrl', 'private evidence']) {
      assert.ok(!page.includes(privateValue));
    }
  });
});

const EN_ARCHIVE_IDS = [
  '2026-07-30-coldcard-entropy', '2026-01-30-phpcoinaddress', '2025-04-03-pypi-bitcoinlib',
  '2024-01-04-bip3x-weak-rng', '2023-11-14-randstorm', '2023-08-08-milk-sad',
  '2022-06-07-electrum-file-scheme', '2021-05-11-cake-wallet-seeds',
  '2020-05-18-coldcard-laser', '2020-01-31-trezor-voltage-glitch', '2018-11-20-event-stream-copay',
  '2014-04-11-heartbleed', '2013-08-11-android-securerandom',
];

const NOVEMBER_EN_IMPORT_IDS = [
  'bitcoin-core-2026-11-10-security-alert-upd2',
  'albyhub-2026-11-14-security-alert',
  'ghsa-malware-2026-11-17-security-alert',
  'ghsa-malware-2026-11-17-security-alert-upd',
  'coldcard-2026-11-24-security-alert-upd',
  'delving-bitcoin-2026-11-25-security-alert',
];
const NOVEMBER_EN_PREPARED_AT = '2026-12-12T12:44:32.879Z';
const COLDCARD_POSTMORTEM_ID = 'coldcard-2026-11-24-security-alert-upd';
const NOVEMBER_NATIVE_SIBLINGS = [
  'bitcoin-core-2026-11-10-security-alert',
  'bitcoin-core-2026-11-10-security-alert-upd',
  'ghsa-malware-2026-11-17-security-alert-upd2',
  'ghsa-malware-2026-11-17-security-alert-upd3',
];

test('historical English translations stay visible without becoming new RSS or JSON announcements', async () => {
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site'); await copySite(site);
    const catalog = JSON.parse(await text(join(site, 'src/data/en-historical-import.json')));
    assert.equal(catalog.entries.length, 163 + NOVEMBER_EN_IMPORT_IDS.length);
    assert.deepEqual(catalog.entries.slice(163).map(({ slug }) => slug), NOVEMBER_EN_IMPORT_IDS);
    const fixture = frontmatter(await text(join(FIXTURES, 'site-generated-alert-en-v1.md')));
    delete fixture.parent;
    const existing = { ...fixture, title: 'Existing live English alert', pubDate: '2039-01-01T00:00:00.000Z',
      enPublishedAt: '2039-01-01T01:00:00.000Z' };
    await writeFile(join(site, 'src/content/en/incidents/fixture-en-existing-live.md'),
      `---\n${Object.entries(existing).map(([k,v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n`);
    const importedIds = new Set(catalog.entries.map(entry => entry.slug));
    const english = await corpus(join(site, 'src/content/en/incidents'));
    const baseline = english.filter(entry => !importedIds.has(entry.id));
    let build = buildSite(site); assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    let rss = await text(join(site, 'dist/en/rss.xml'));
    assert.equal((rss.match(/<item>/g) ?? []).length, baseline.length, 'only actual non-imported entries belong in RSS');
    for (const entry of baseline) {
      const { item } = rssItemFor(rss, entry.id, 'en');
      assert.ok(item.includes(new Date(entry.data.enPublishedAt).toUTCString()));
    }
    const assertSubscriptionIds = async (expectedIds) => {
      const rssIds = (await subscriptionItems(site, 'en')).map(({ link }) => new URL(link).pathname.split('/').at(-2));
      const json = JSON.parse(await text(join(site, 'dist/en/incidents.json')));
      assert.deepEqual([...rssIds].sort(), [...expectedIds].sort());
      assert.deepEqual(json.items.map(({ id }) => id), rssIds);
      for (const slug of NOVEMBER_NATIVE_SIBLINGS) assert.ok(rssIds.includes(slug), slug);
    };
    await assertSubscriptionIds(baseline.map(({ id }) => id));
    const feed = await text(join(site, 'dist/en/feed/index.html'));
    const feedIds = [...feed.matchAll(/<a href="\/en\/incidents\/([^/"]+)\/"[^>]*>/g)].map(([, id]) => id);
    for (const { slug } of catalog.entries) {
      assert.ok(feedIds.includes(slug), `${slug}: history remains visible`);
      assert.ok(existsSync(join(site, `dist/en/incidents/${slug}/index.html`)), `${slug}: own page remains`);
    }
    assert.deepEqual([...feedIds].sort(), english.map(({ id }) => id).sort());
    const dates = new Map(english.map(({ id, data }) => [id, data.pubDate.valueOf()]));
    assert.deepEqual(feedIds.map(id => dates.get(id)), [...dates.values()].sort((a, b) => b - a));
    for (const slug of NOVEMBER_EN_IMPORT_IDS) {
      const enPage = await text(join(site, `dist/en/incidents/${slug}/index.html`));
      const ruPage = await text(join(site, `dist/incidents/${slug}/index.html`));
      assert.ok(enPage.includes(`rel="alternate" hreflang="ru" href="https://tower21.org/ru/incidents/${slug}/"`), slug);
      assert.ok(ruPage.includes(`rel="alternate" hreflang="en" href="https://tower21.org/en/incidents/${slug}/"`), slug);
      const { data } = english.find(({ id }) => id === slug);
      for (const { url } of data.links) assert.ok(enPage.includes(`href="${url}"`), slug);
    }
    const parent = 'start9-2026-08-26-cln-update';
    const ruParent = frontmatter(await text(join(site, `src/content/incidents/${parent}.md`)));
    const added = ['fresh-en-root', 'fresh-en-update'];
    for (const [index, id] of added.entries()) {
      const data = { ...fixture, title: `Fresh English ${index ? 'update' : 'root'}`, description: 'Newly published English content.',
        pubDate: `2040-01-0${index + 1}T00:00:00.000Z`, enPublishedAt: `2040-01-0${index + 1}T01:00:00.000Z`,
        incidentKey: index ? ruParent.incidentKey : 'fixture|fresh-en-root', ...(index ? { parent } : {}) };
      await writeFile(join(site, `src/content/en/incidents/${id}.md`), `---\n${Object.entries(data).map(([k,v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n`);
    }
    build = buildSite(site); assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    rss = await text(join(site, 'dist/en/rss.xml'));
    assert.equal((rss.match(/<item>/g) ?? []).length, baseline.length + added.length);
    for (const entry of baseline) rssItemFor(rss, entry.id, 'en');
    for (const [index, id] of added.entries()) {
      const { item, canonical } = rssItemFor(rss, id, 'en');
      assert.ok(item.includes(`<guid isPermaLink="true">${canonical.replace('https://tower21.org', 'https://sec.21ideas.org')}</guid>`));
      assert.ok(item.includes(new Date(`2040-01-0${index + 1}T01:00:00.000Z`).toUTCString()));
      assert.match(item, /Newly published English content/);
    }
    await assertSubscriptionIds([...baseline.map(({ id }) => id), ...added]);
    const update = await text(join(site, 'dist/en/incidents/fresh-en-update/index.html'));
    assert.ok(update.includes(`href="/en/incidents/${parent}/"`));
  });
});

test('the manual import preserves source metadata and rejects a malformed catalog at build', async () => {
  const catalog = JSON.parse(await text(join(REPOSITORY, 'src/data/en-historical-import.json')));
  assert.equal(catalog.sourceCommit, '682418481d8b8d7d9fae8599de1519a5204c195e');
  assert.equal(catalog.preparedAt, '2026-11-01T06:51:04.634Z');
  const imported = await corpus(join(REPOSITORY, 'src/content/en/incidents'));
  const byId = new Map(imported.map(entry => [entry.id, entry.data]));
  let updates = 0;
  for (const entry of catalog.entries) {
    const ruBytes = await readFile(join(REPOSITORY, `src/content/incidents/${entry.slug}.md`));
    assert.equal(createHash('sha256').update(ruBytes).digest('hex'), entry.sourceSha256, entry.slug);
    const ru = frontmatter(ruBytes.toString()), en = byId.get(entry.slug);
    assert.ok(en, entry.slug);
    assert.equal(en.pubDate.toISOString(), ru.pubDate.toISOString());
    assert.equal(en.product, ru.product); assert.equal(en.vendor, ru.vendor);
    assert.deepEqual(displayUrgency(en, 'en'), displayUrgency(ru, 'en'));
    assert.deepEqual(displayAudience(en.audience, 'en'), displayAudience(ru.audience, 'en'));
    if (entry.slug === COLDCARD_POSTMORTEM_ID) {
      assert.deepEqual(ru.links, [{
        label: 'blog.coinkite.com', url: 'https://blog.coinkite.com/coldcard-seed-generation-incident-postmortem/',
      }]);
      assert.deepEqual(en.links, [{
        label: 'blog.coinkite.com',
        url: 'https://blog.coinkite.com/reports/coldcard-seed-generation-incident-postmortem-2026-11-23.pdf',
      }]);
    } else {
      assert.deepEqual(en.links, ru.links);
    }
    assert.equal(en.parent, ru.parent);
    assert.equal(en.incidentKey, ru.incidentKey ?? entry.manualIdentity);
    if (NOVEMBER_EN_IMPORT_IDS.includes(entry.slug)) {
      for (const key of ['statusTags', 'audience', 'hijacked', 'unsafeInstruction']) {
        assert.deepEqual(en[key], ru[key], `${entry.slug}: ${key}`);
      }
      assert.equal(en.enPublishedAt, NOVEMBER_EN_PREPARED_AT, entry.slug);
      assert.equal(en.parent, undefined, entry.slug);
    }
    if (en.parent) { updates++; assert.ok(byId.has(en.parent)); }
  }
  assert.equal(updates, 37);
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site'); await copySite(site);
    await writeFile(join(site, 'src/data/en-historical-import.json'), JSON.stringify({ ...catalog, entries: [...catalog.entries, catalog.entries[0]] }));
    const build = buildSite(site); assert.notEqual(build.status, 0);
    assert.match(`${build.stdout}\n${build.stderr}`, /Invalid EN historical import catalog/);
  });
});

test('the selected English chronicles retain RU dates and source identity without alert fields', async () => {
  const entries = await corpus(join(REPOSITORY, 'src/content/en/archive'));
  assert.deepEqual(entries.map(e => e.id).sort(), [...EN_ARCHIVE_IDS].sort());
  for (const { id, data } of entries) {
    const ru = frontmatter(await text(join(REPOSITORY, `src/content/archive/${id}.md`)));
    assert.equal(data.pubDate.toISOString(), ru.pubDate.toISOString(), id);
    assert.equal(data.sourceUrl, ru.sourceUrl, id); assert.equal(data.source, ru.source, id);
    assert.equal(data.external, true); assert.equal(new URL(data.sourceUrl).protocol, 'https:');
    assert.deepEqual(Object.keys(data).sort(), ['external', 'pubDate', 'source', 'sourceUrl', 'title']);
    assert.doesNotMatch(data.title, /\p{Script=Cyrillic}/u);
  }
});

test('English chronicles render as external references, outside RSS, incident routes and counters', async () => {
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site'); await copySite(site);
    const build = buildSite(site); assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    const en = await text(join(site, 'dist/en/feed/index.html'));
    const ru = await text(join(site, 'dist/feed/index.html'));
    const rss = await text(join(site, 'dist/en/rss.xml'));
    const index = await text(join(site, 'dist/en/index.html'));
    assert.match(en, /id="archive"/); assert.match(en, />Chronicles</);
    assert.match(en, /data-audience-archive-link/); assert.match(en, /href="\/en\/feed#archive"/);
    const posts = await corpus(join(site, 'src/content/en/incidents'));
    assert.ok(index.includes(`<span>alerts<b>${posts.length}</b></span>`));
    let position = -1;
    for (const id of EN_ARCHIVE_IDS) {
      const data = frontmatter(await text(join(site, `src/content/en/archive/${id}.md`)));
      const row = rowFor(en, `href="${data.sourceUrl}"`);
      assert.ok(row.includes(data.title.replaceAll('&', '&amp;')), id);
      assert.doesNotMatch(row, /data-audience|\/en\/incidents\//);
      const next = en.indexOf(`href="${data.sourceUrl}"`); assert.ok(next > position); position = next;
      assert.ok(!rss.includes(data.title), id);
      assert.equal(existsSync(join(site, `dist/en/incidents/${id}/index.html`)), false, id);
      const original = frontmatter(await text(join(site, `src/content/archive/${id}.md`)));
      assert.ok(ru.includes(original.title)); assert.ok(!en.includes(original.title));
    }
  });
});

test('English chronicles reject private fields, unsafe sources and nonempty body text', async () => {
  for (const field of ['reason: "private"', 'sourceUrl: "javascript:alert(1)"', 'sourceUrl: "https://user:secret@example.org/"', 'body']) {
    await withTemporaryDirectory(async root => {
      const site = join(root, 'site'); await copySite(site);
      const directory = join(site, 'src/content/en/archive');
      assert.ok((await readdir(directory)).length);
      await writeFile(join(directory, 'fixture-invalid-archive.md'), `---\ntitle: "Invalid archive fixture"\npubDate: 2021-01-01\nexternal: true\nsource: "example.org"\n${field.startsWith('sourceUrl:') ? '' : 'sourceUrl: "https://example.org/"\n'}${field === 'body' ? '' : `${field}\n`}---\n${field === 'body' ? 'Private body must not be ignored.' : ''}`);
      const build = buildSite(site); assert.notEqual(build.status, 0);
      assert.match(`${build.stdout}\n${build.stderr}`, /data does not match collection schema|EN archive entry body must be empty/);
    });
  }
});

const instructionCases = JSON.parse(await text(join(FIXTURES, 'instruction-safety-v1.json')));
const instructionFields = (data) => Object.entries(data).map(([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`).join('\n');

async function installInstructionFixtures(site, omitWarningActions) {
  const editorialPath = join(site, 'src/data/incident-product-ids.json');
  const assignments = JSON.parse(await text(editorialPath));
  for (const { name, data } of instructionCases) {
    const id = `fixture-instruction-v1-${name}`;
    // Broad RU reader may receive private producer fields; they must never render.
    const ru = { ...data, reason: 'PRIVATE_REASON_SENTINEL', instructionEvidence: 'PRIVATE_EVIDENCE_SENTINEL' };
    const en = { ...data, title: `English ${data.title}`, enPublishedAt: data.pubDate.replace('00:00:00', '00:05:00') };
    if (omitWarningActions && (data.unsafeInstruction || data.hijacked)) {
      delete ru.action;
      delete en.action;
    }
    await writeFile(join(site, `src/content/incidents/${id}.md`), `---\n${instructionFields(ru)}\n---\n`);
    await writeFile(join(site, `src/content/en/incidents/${id}.md`), `---\n${instructionFields(en)}\n---\n`);
    assignments[id] = ['bitcoin-core'];
  }
  await writeFile(editorialPath, JSON.stringify(assignments));
}

async function checkInstructionSurfaces({ omitWarningActions }) {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    await installInstructionFixtures(site, omitWarningActions);
    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    for (const locale of ['ru', 'en']) {
      const prefix = locale === 'en' ? 'en/' : '';
      const htmlPrefix = locale === 'en' ? 'en/' : 'ru/';
      const feed = await text(join(site, `dist/${htmlPrefix}feed/index.html`));
      const rss = await text(join(site, `dist/${prefix}rss.xml`));
      const json = JSON.parse(await text(join(site, 'dist', prefix, 'incidents.json')));
      const productRss = await text(join(site, `dist/${prefix}rss/bitcoin-core.xml`));
      const home = await text(join(site, 'dist', locale === 'en' ? 'index.html' : 'ru/index.html'));
      const card = home.match(/<article class="card panel"[\s\S]*?<\/article>/)?.[0];
      assert.ok(card?.includes('fixture-instruction-v1-dangerous-orphan'));
      assert.ok(card.includes('--accent: var(--dim)'));
      for (const { name, data } of instructionCases) {
        const id = `fixture-instruction-v1-${name}`;
        const page = await text(join(site, `dist/${htmlPrefix}incidents/${id}/index.html`));
        const { item, canonical } = rssItemFor(rss, id, locale);
        assert.equal(rssItemFor(productRss, id, locale).item, item);
        const content = rssContent(item);
        const row = rowFor(feed, `/${htmlPrefix}incidents/${id}/`);
        const dangerous = data.unsafeInstruction === true;
        const entry = json.items.find(post => post.id === id);
        assert.equal(entry.title, locale === 'en' ? 'English ' + data.title : data.title);
        assert.equal(entry.parent, data.parent);
        assert.deepEqual(entry.links, dangerous || data.hijacked ? [] : data.links);
        assert.deepEqual(entry.statusTags, dangerous ? [] : data.statusTags);
        if (dangerous) {
          assert.equal(entry.unsafeInstruction, true);
          assert.equal(entry.description, locale === 'en'
            ? 'The message from the vendor contains a dangerous instruction.'
            : 'В сообщении от вендора есть опасная инструкция.');
          assert.equal(entry.action, locale === 'en'
            ? 'Do not carry out the dangerous action described.'
            : 'Не выполняйте описанное опасное действие.');
        } else if (data.hijacked) {
          assert.equal(entry.hijacked, true);
          assert.equal(entry.description, locale === 'en'
            ? 'The official vendor account appears to be compromised.'
            : 'Похоже, официальный аккаунт вендора угнан.');
          assert.equal(entry.action, locale === 'en'
            ? 'Do not follow links from its posts or enter your seed anywhere.'
            : 'Не переходите по ссылкам из его постов и никуда не вводите seed.');
        } else {
          assert.equal(entry.description, data.description);
          assert.equal(entry.action, data.action);
        }
        const warning = locale === 'en'
          ? 'The message from Vendor &lt;img src=x onerror=alert(1)&gt; &amp; &quot;quoted&quot; contains a dangerous instruction.'
          : 'В сообщении от Vendor &lt;img src=x onerror=alert(1)&gt; &amp; &quot;quoted&quot; есть опасная инструкция.';
        // Astro text nodes need not escape quotes; decoded text still cannot create elements.
        for (const output of [page, content]) {
          assert.equal(output.replaceAll('&quot;', '"').includes(warning.replaceAll('&quot;', '"')), dangerous, `${locale} ${name} warning`);
          assert.equal(output.includes(locale === 'en' ? 'Do not carry out the dangerous action described.' : 'Не выполняйте описанное опасное действие.'), dangerous);
          assert.equal(output.includes(locale === 'en' ? 'account appears to be compromised.' : 'угнан.'), data.hijacked);
          assert.ok(!output.includes('<img src=x'));
          assert.equal(output.includes(data.links[0].url), !dangerous && !data.hijacked);
        }
        for (const output of [page, row, item, card, JSON.stringify(entry)]) {
          for (const privateValue of ['PRIVATE_REASON_SENTINEL', 'PRIVATE_EVIDENCE_SENTINEL', 'instructionEvidence']) assert.ok(!output.includes(privateValue));
        }
        const facts = locale === 'en' ? ['Exploitation confirmed', 'Patch available'] : ['Эксплуатация подтверждена', 'Патч есть'];
        for (const fact of facts) {
          assert.equal(page.includes(`>${fact}</span>`), !dangerous);
          assert.equal(row.includes(`>${fact}</span>`), !dangerous);
          assert.equal(item.includes(`<category>${fact}</category>`), !dangerous);
          if (dangerous) assert.ok(!card.includes(`>${fact}</span>`));
        }
        assert.deepEqual(rowAudiences(row), ['holders', 'developers']);
        assert.ok(item.includes(`<category>${locale === 'en' ? 'Hodlers' : 'Ходлеры'}</category>`));
        assert.equal(entry.url, canonical);
        const htmlCanonical = `https://tower21.org/${htmlPrefix}incidents/${id}/`;
        assert.ok(page.includes(`rel="canonical" href="${htmlCanonical}"`));
        assert.ok(page.includes(`hreflang="${locale === 'en' ? 'ru' : 'en'}"`));
        assert.ok(page.includes(`content="${data.pubDate}"`));
        assert.ok(item.includes(`<pubDate>${new Date(data.pubDate.replace('00:00:00', locale === 'en' ? '00:05:00' : '00:00:00')).toUTCString()}</pubDate>`));
        if (name === 'dangerous-update') assert.ok(page.includes(`href="/${htmlPrefix}incidents/fixture-instruction-v1-dangerous-root/"`));
        if (name === 'dangerous-orphan') assert.ok(!page.includes(`href="/${htmlPrefix}incidents/fixture-instruction-v1-missing-root/"`));
        if (name === 'confirmed-compromise') assert.ok(content.includes('The vendor confirmed the account compromise.'));
      }
    }
  });
}

test('instruction-safety v1 preserves legacy meanings and renders neutral bilingual warnings across public surfaces',
  () => checkInstructionSurfaces({ omitWarningActions: false }));

test('instruction-safety v1 supplies both localized warning fields even without a source action',
  () => checkInstructionSurfaces({ omitWarningActions: true }));

test('instruction-safety v1 rejects malformed and conflicting markers without relaxing strict English artifacts', async (t) => {
  const valid = instructionCases.find(({ name }) => name === 'dangerous-root').data;
  for (const locale of ['ru', 'en']) {
    const cases = [
      [{ ...valid, unsafeInstruction: 'true' }, '', 'unsafeInstruction'],
      [{ ...valid, unsafeInstruction: true, hijacked: true }, '', 'hijacked and unsafeInstruction cannot both be true'],
    ];
    if (locale === 'en') {
      for (const field of ['reason', 'instructionEvidence', 'unknownPrivateKey']) cases.push([{ ...valid, [field]: 'PRIVATE' }, '', field]);
      cases.push([valid, 'Nonempty private body.', 'EN v1 artifact body must be empty']);
      cases.push([{ ...valid, enPublishedAt: '2030-01-01T00:00:00.000Z' }, '', 'enPublishedAt']);
    }
    for (const [fields, body, expected] of cases) {
      await t.test(`${locale} ${expected} ${fields.hijacked ? 'conflict' : body ? 'body' : 'shape'}`, () => withTemporaryDirectory(async (directory) => {
        const site = join(directory, 'site');
        await copySite(site);
        const data = locale === 'en' ? { enPublishedAt: valid.pubDate, ...fields } : fields;
        await writeFile(join(site, `src/content/${locale === 'en' ? 'en/' : ''}incidents/fixture-instruction-v1-invalid.md`), `---\n${instructionFields(data)}\n---\n${body}`);
        const build = buildSite(site);
        assert.notEqual(build.status, 0, `${locale} ${expected} must fail build`);
        assert.ok(`${build.stdout}\n${build.stderr}`.includes(expected), `${build.stdout}\n${build.stderr}`);
      }));
    }
  }
});

test('unsafe Russian instructions suppress legacy Markdown bodies without changing historical rendering', async (t) => {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    const originalUrl = 'https://source.invalid/instruction-body-original';
    const body = `PRIVATE_BODY_EVIDENCE\n\n[Original source](${originalUrl})\n\n<a href="${originalUrl}">Original HTML link</a>\n\nЭксплуатация подтверждена. Патч есть.\n`;
    const cases = [
      ['absent', {}],
      ['false', { unsafeInstruction: false }],
      ['legacy-hijacked', { hijacked: true }],
      ['dangerous', { unsafeInstruction: true }],
    ];
    const editorialPath = join(site, 'src/data/incident-product-ids.json');
    const assignments = JSON.parse(await text(editorialPath));
    for (const [name, markers] of cases) {
      const fields = { title: `RU body fixture ${name}`, description: 'Public explanation', pubDate: '2041-01-01T00:00:00.000Z', statusTags: [], ...markers };
      assignments[`fixture-instruction-body-${name}`] = ['bitcoin-core'];
      await writeFile(join(site, `src/content/incidents/fixture-instruction-body-${name}.md`), `---\n${instructionFields(fields)}\n---\n${body}`);
    }
    await writeFile(editorialPath, JSON.stringify(assignments));
    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
    const rss = await text(join(site, 'dist/rss.xml'));
    const productRss = await text(join(site, 'dist/rss/bitcoin-core.xml'));
    for (const [name, markers] of cases) {
      const id = `fixture-instruction-body-${name}`;
      const page = await text(join(site, `dist/incidents/${id}/index.html`));
      const { item } = rssItemFor(rss, id);
      assert.equal(rssItemFor(productRss, id).item, item);
      for (const [surface, output] of [['page', page], ['RSS', rssContent(item)]]) {
        await t.test(`${name} ${surface}`, () => {
          for (const value of ['PRIVATE_BODY_EVIDENCE', originalUrl, 'Эксплуатация подтверждена', 'Патч есть']) {
            assert.equal(output.includes(value), !markers.unsafeInstruction, `${surface} ${value}`);
          }
          assert.ok(output.includes('Public explanation'));
          assert.equal(output.includes('есть опасная инструкция.'), Boolean(markers.unsafeInstruction));
        });
      }
    }
  });
});

test('source totals use the correct forms for each count', () => {
  assert.equal(sourceTotals('ru', 72, 142), '72 активных проекта · 142 источника');
  assert.equal(sourceTotals('ru', 71, 115), '71 активный проект · 115 источников');
  assert.equal(sourceTotals('ru', 111, 121), '111 активных проектов · 121 источник');
  assert.equal(sourceTotals('ru', 12, 14), '12 активных проектов · 14 источников');
  assert.equal(sourceTotals('en', 1, 2), '1 active project · 2 sources');
  assert.equal(sourceTotals('en', 0, 1), '0 active projects · 1 source');
});

test('the Russian and English source catalogs link to the same monitored sources', async () => {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    const registryPath = join(site, 'src/data/source-list.json');
    const registry = JSON.parse(await text(registryPath));
    const ledgerUrl = 'https://donjon.ledger.com/lsb/';
    const ledgerLabelEn = 'Ledger Donjon · Security bulletins & advisories';
    const ledgerLink = registry.sources.flatMap((source) => source.links).find(({ url }) => url === ledgerUrl);
    assert.ok(ledgerLink, `missing source ${ledgerUrl}`);
    assert.equal(ledgerLink.labelEn, 'Bulletins · donjon.ledger.com');
    ledgerLink.labelEn = ledgerLabelEn;
    await writeFile(registryPath, JSON.stringify(registry));
    const build = buildSite(site);
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);

    const russian = await text(join(site, 'dist/sources/index.html'));
    const english = await text(join(site, 'dist/en/sources/index.html'));
    assert.match(russian, /<html lang="ru">/);
    assert.match(english, /<html lang="en">/);
    assert.ok(russian.includes('hreflang="en" href="https://tower21.org/en/sources/"'));
    assert.ok(english.includes('hreflang="ru" href="https://tower21.org/ru/sources/"'));
    assert.ok(russian.includes('Манифесты прошивок'));
    assert.ok(english.includes('Firmware manifests'));
    const { updatedAt, sources } = registry;
    const active = sources.filter((source) => source.enabled && source.verified);
    const sourceCount = active.reduce((count, source) => count + source.links.length, 0);
    const date = new Date(`${updatedAt}T00:00:00Z`);
    for (const [page, locale, dateLabel, totals] of [
      [russian, 'ru-RU', 'Список обновлён', sourceTotals('ru', active.length, sourceCount)],
      [english, 'en-GB', 'List updated', `${active.length} active projects · ${sourceCount} sources`],
    ]) {
      const formattedDate = new Intl.DateTimeFormat(locale, {
        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
      }).format(date);
      assert.equal(page.match(/<time datetime="([^"]+)"/u)?.[1], updatedAt);
      assert.deepEqual(
        page.match(/>([^<>]+) <time datetime="[^"]+"[^>]*>([^<]+)<\/time>/u)?.slice(1),
        [dateLabel, formattedDate],
      );
      assert.equal(page.match(/<span class="source-totals"[^>]*>([^<]+)<\/span>/u)?.[1], totals);
      assert.deepEqual(
        [...page.matchAll(/<section[^>]*id="((?:group-[A-I])|not-tracked)"[^>]*>/gu)].map(([, id]) => id),
        ['group-A', 'group-B', 'group-C', 'group-D', 'group-E', 'group-F', 'group-G', 'group-H', 'group-I', 'not-tracked'],
      );
      const wallets = page.match(/<section[^>]*id="group-B"[^>]*>[\s\S]*?<\/section>/u)?.[0];
      assert.ok(wallets);
      assert.match(wallets, />Coinos<\/span>/u);
      assert.match(wallets, />Coinos v3<\/span>/u);
    }
    // Compare the values a reader sees, decoding Astro's escaped text and attributes once.
    const decoded = (value) => value.replaceAll('&quot;', '"').replaceAll('&#39;', "'")
      .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
    const sourceLists = (page) => [...page.matchAll(/<ul class="source-links"[^>]*>(.*?)<\/ul>/gs)]
      .map(([, list]) => list);
    const sourceHrefs = (page) => sourceLists(page)
      .flatMap((list) => [...list.matchAll(/href="([^"]+)"/g)].map(([, url]) => decoded(url)));
    const urls = sourceHrefs(russian);
    assert.deepEqual(sourceHrefs(english), urls);

    const sourceLabels = (page) => sourceLists(page)
      .flatMap((list) => [...list.matchAll(/<a href="([^"]+)"[^>]*>([^<]*)<\/a>/gu)]
        .map(([, url, label]) => ({ url: decoded(url), label: decoded(label) })));
    // Compare every link including inactive projects and preserve duplicates.
    const pairs = (links) => links.map(({ url, label }) => JSON.stringify([url, label])).sort();
    const registered = sources.flatMap((source) => source.links);
    const russianLabels = sourceLabels(russian);
    assert.deepEqual(pairs(russianLabels), pairs(registered));
    assert.equal(russianLabels.find(({ url }) => url === ledgerUrl)?.label, ledgerLink.label);
    const englishLabels = sourceLabels(english);
    assert.deepEqual(englishLabels.map(({ url }) => url), urls);
    assert.deepEqual(pairs(englishLabels), pairs(registered.map(({ url, label, labelEn }) => ({
      url, label: labelEn ?? label,
    }))));
    assert.equal(englishLabels.find(({ url }) => url === ledgerUrl)?.label, ledgerLabelEn);
    for (const { url, label } of englishLabels) {
      assert.ok(label.trim(), `empty English source label at ${url}`);
      assert.doesNotMatch(label, /\p{Script=Cyrillic}/u, `untranslated English source label at ${url}`);
    }
    for (const url of [
      'https://github.com/breez/spark-sdk',
      'https://medium.com/feed/breez-technology',
      'https://x.com/Breez_Tech',
      'https://github.com/BoltzExchange/boltz-backend',
      'https://github.com/BoltzExchange/boltz-web-app',
    ]) assert.equal(urls.filter((sourceUrl) => sourceUrl === url).length, 1, `monitored source ${url}`);
    for (const url of [
      'https://github.com/breez/breez-sdk-liquid',
      'https://blog.boltz.exchange/feed',
    ]) assert.ok(!urls.includes(url), `unavailable source ${url}`);
    for (const url of [
      'https://braiins.com/blog/rss.xml',
      'https://x.com/Braiins',
      'https://downloads.braiins.com/braiins-os/',
    ]) assert.equal(urls.filter((sourceUrl) => sourceUrl === url).length, 1, `Braiins source ${url}`);
    assert.equal((russian.match(/>Braiins<\/span>/g) ?? []).length, 1);
    assert.equal((english.match(/>Braiins<\/span>/g) ?? []).length, 1);
    assert.ok(russian.includes('Релизы Braiins OS'));
    assert.ok(english.includes('Braiins OS releases'));
    for (const url of [
      'https://bitkey.world/security-updates',
      'https://github.com/proto-at-block/bitkey',
      'https://github.com/trezor/trezor-firmware',
      'https://github.com/trezor/data/tree/master/firmware',
      'https://github.com/ElementsProject/elements',
      'https://blog.liquid.net/rss/',
      'https://github.com/BitBoxSwiss/bitbox-wallet-app',
      'https://github.com/bitcoin-core/secp256k1',
      'https://github.com/Blockstream/green_qt',
      'https://github.com/Start9Labs/start-technologies',
      'https://github.com/blinkbitcoin/blink-legacy',
      'https://blog.blockstream.com/sitemap-posts.xml',
      'https://git.coinos.io/coinos-server.git/atom/?h=master',
      'https://git.coinos.io/coinos-ui.git/atom/?h=master',
      'https://git.coinos.io/coinosv3.git/atom/?h=master',
      'https://git.coinos.io/coinosv3-server.git/atom/?h=master',
    ]) assert.ok(urls.includes(url), `missing source ${url}`);
    assert.ok(!urls.some((url) => url.includes('bitcoinknots/bitcoin')));
    assert.ok(!urls.includes('https://github.com/Start9Labs/start-os'));
    assert.ok(!urls.includes('https://github.com/blinkbitcoin/blink'));
    assert.ok(!urls.includes('https://blog.blockstream.com/feed/'));
    assert.ok(!urls.some((url) => url.startsWith('https://github.com/coinos/')));
  });
});

test('BTCPay 2.5.0 dotted library name renders as code on the incident page', async () => {
  await withTemporaryDirectory(async directory => {
    const site = join(directory, 'site');
    await copySite(site, { emptyEnglishIncidents: true, russianIncidentIds: new Set() });
    const slug = 'btcpay-2026-12-10-security-alert';
    const library = 'BTCPayServer.Lightning';
    const release = 'https://github.com/btcpayserver/btcpayserver/releases/tag/v2.5.0';
    await writeFile(join(site, 'src/content/incidents', slug + '.md'), [
      '---', 'title: ' + library + ' и BTCPay Server', 'description: В релизе 2.5.0 учтены исправления для ' + library + '.',
      'action: Обновите BTCPay Server.', 'pubDate: 2026-12-10T15:11:15Z', 'audience: [merchant_infra]',
      'vendor: BTCPay Server', 'product: ' + library, 'statusTags: []', 'hijacked: false', 'unsafeInstruction: false',
      'incidentKey: btcpay-release', 'links:', '  - label: github.com', '    url: ' + release, '---', '',
    ].join('\n'));
    const build = buildSite(site);
    assert.equal(build.status, 0, build.stderr || build.stdout);
    const html = await text(join(site, 'dist/incidents', slug, 'index.html'));
    assert.match(html, /<h1[^>]*><code>BTCPayServer\.Lightning<\/code> и BTCPay Server<\/h1>/);
    assert.ok(html.includes('для <code>' + library + '</code>.'));
    assert.ok(html.includes('href="' + release + '"'));
    assert.doesNotMatch(html, /href="[^"]*BTCPayServer\.Lightning/i);
  });
});

test('RSS categories identify reviewed products and keep literal audience values separate', async () => {
  await withTemporaryDirectory(async (root) => {
    const site = join(root, 'site');
    await copySite(site, { emptyEnglishIncidents: true, russianIncidentIds: new Set() });
    const fixture = {
      title: 'Subscription fixture', description: '', pubDate: '2031-01-01T00:00:01.123Z',
      audience: ['holders', 'product-id:bitcoin-core', '  VeNdOr:source', 'Product:a', '<ops & dev>'],
      statusTags: ['patch_available'], incidentKey: 'fixture', hijacked: false, links: [],
    };
    for (const prefix of ['', 'en/']) {
      for (const [id, names] of Object.entries({
        absent: {}, known: { product: 'BITCOIN   CORE', vendor: 'Bitcoin Core' },
        unknown: { product: 'bitciin <pkg>', vendor: 'A & B' },
      })) {
        const data = { ...fixture, ...names, ...(prefix && { enPublishedAt: '2031-01-02T00:00:01.789Z' }) };
        await writeFile(join(site, 'src/content', prefix + 'incidents', id + '.md'), '---\n' + instructionFields(data) + '\n---\n');
      }
    }
    const build = buildSite(site);
    assert.equal(build.status, 0, build.stdout + build.stderr);
    for (const locale of ['ru', 'en']) {
      const items = await subscriptionItems(site, locale);
      assert.equal(items.length, 3);
      for (const item of items) {
        const id = item.link.split('/').at(-2);
        assert.equal(item.guid, `https://sec.21ideas.org/${locale === 'en' ? 'en/' : ''}incidents/${id}/`);
        const expected = [
          ...(locale === 'ru' ? ['Патч есть', 'Ходлеры'] : ['Patch available', 'Hodlers']),
          'audience:product-id:bitcoin-core', 'audience:  VeNdOr:source', 'audience:Product:a', '<ops & dev>',
        ];
        if (id === 'known') expected.push('product:Bitcoin Core', 'vendor:Bitcoin Core', 'product-id:bitcoin-core');
        if (id === 'unknown') expected.push('product:bitciin <pkg>', 'vendor:A & B');
        assert.deepEqual(item.category, expected, locale + '/' + id);
      }
    }
  });
});
