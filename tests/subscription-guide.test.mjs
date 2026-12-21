import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { XMLParser } from 'fast-xml-parser';
import { parse } from 'ultrahtml';
import { querySelector, querySelectorAll } from 'ultrahtml/selector';
import { EN_TELEGRAM_URL, NOSTR_URL, TELEGRAM_URL } from '../src/consts.ts';
import catalogue from '../src/data/product-subscriptions.json' with { type: 'json' };
import { productSubscriptionLabel } from '../src/product-subscriptions.ts';
import { buildSite, copySite, rssItemFor, text, withTemporaryDirectory } from './helpers/site.mjs';

const origin = 'https://tower21.org';
const xmlParser = new XMLParser();

function checkFeedActions(container, locale, name, path) {
  const expectedUrl = origin + path;
  const links = querySelectorAll(container, 'a[data-rss-link]');
  assert.equal(links.length, 1, name);
  const [xml] = links;
  assert.ok(!('hidden' in xml.attributes), name);
  assert.equal(xml.attributes.href, path, name);
  assert.equal(xml.attributes['aria-label'], locale === 'ru'
    ? `Открыть RSS — ${name}`
    : `Open RSS — ${name}`);
  const buttons = querySelectorAll(container, 'button[data-rss-copy]');
  assert.equal(buttons.length, 1, name);
  const [copy] = buttons;
  assert.equal(copy.attributes['aria-label'], locale === 'ru'
    ? `Копировать RSS-адрес — ${name}`
    : `Copy RSS URL — ${name}`);
  assert.ok('hidden' in copy.attributes, name);
  const feedback = querySelector(container, '[role=status]');
  assert.equal(feedback.attributes['data-success'], locale === 'ru' ? 'Адрес скопирован.' : 'URL copied.');
  assert.equal(feedback.attributes['data-failure'], locale === 'ru'
    ? 'Скопируйте адрес вручную.'
    : 'Copy the URL manually.');

  assert.equal(querySelectorAll(container, 'details').length, 0, name);
  const manual = querySelector(container, '[data-rss-manual]');
  assert.ok('hidden' in manual.attributes, name);
  const address = querySelector(manual, 'textarea[readonly]');
  assert.equal(address.children[0].value, expectedUrl, name);
}

test('both guides offer one RSS action per feed with a no-script link and a hidden manual fallback', async () => {
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site');
    await copySite(site);
    const build = buildSite(site);
    assert.equal(build.status, 0, build.stdout + build.stderr);

    for (const locale of ['ru', 'en']) {
      const prefix = locale === 'en' ? '/en' : '';
      const htmlPrefix = locale === 'en' ? '/en' : '/ru';
      const path = htmlPrefix + '/subscribe/';
      const alternateLocale = locale === 'en' ? 'ru' : 'en';
      const alternate = locale === 'en' ? '/ru/subscribe/' : '/en/subscribe/';
      const html = parse(await text(join(site, 'dist', path, 'index.html')));
      assert.equal(querySelector(html, 'html').attributes.lang, locale);
      assert.equal(querySelector(html, 'link[rel=canonical]').attributes.href, origin + path);
      assert.equal(querySelector(html, `link[hreflang=${alternateLocale}]`).attributes.href, origin + alternate);
      assert.equal(querySelector(html, 'a[data-language-switch]').attributes.href, alternate);
      const mainPath = prefix + '/rss.xml';
      assert.equal(querySelector(html, 'link[type="application/rss+xml"]').attributes.href, origin + mainPath);
      assert.equal(xmlParser.parse(await text(join(site, 'dist', mainPath))).rss.channel.language, locale);
      checkFeedActions(querySelector(html, '#main-rss'), locale, locale === 'en' ? 'Main feed' : 'Общая лента', mainPath);

      const channels = querySelectorAll(html, '#main-rss a')
        .map(link => link.attributes.href).filter(href => href !== mainPath);
      assert.deepEqual(channels, locale === 'en' ? [EN_TELEGRAM_URL, NOSTR_URL] : [TELEGRAM_URL]);
      assert.equal(querySelectorAll(html, 'a[href="#product-feeds"]').length, 0);
      const search = querySelector(html, '#product-feeds input[type=search]');
      assert.equal(search?.attributes.placeholder, 'Bitcoin Core', locale);
      const instructions = querySelector(html, 'noscript p').children[0].value;
      assert.match(instructions, locale === 'en'
        ? /browser menu.*Add feed.*refresh/i
        : /меню браузера.*Добавить ленту.*обновите ленту/i);

      const localeLinks = locale === 'en'
        ? ['/', '/en/feed', '/en/subscribe/', '/en/support', '/en/about', '/en/sources']
        : ['/ru/', '/ru/feed/', '/ru/subscribe/', '/ru/support/', '/ru/about/'];
      for (const suffix of ['/', '/feed/', '/subscribe/', '/updates/', '/about/']) {
        const route = suffix === '/' ? localeLinks[0] : htmlPrefix + suffix;
        const page = parse(await text(join(site, 'dist', route, 'index.html')));
        const footer = querySelector(page, 'footer');
        const footerHome = querySelector(footer, `a[href="${localeLinks[0]}"]`);
        assert.equal(footerHome?.children[0].value, 'Tower 21', suffix);
        const attribution = locale === 'en' ? 'https://21ideas.org/en/' : 'https://21ideas.org';
        assert.equal(querySelector(footer, `a[href="${attribution}"]`)?.children[0].value, '21ideas', suffix);
        const subscribe = querySelector(footer, `a[href="${path}"]`);
        assert.match(subscribe?.attributes['aria-label'] ?? '', /RSS/, suffix);
        assert.ok(querySelector(subscribe, 'svg'), suffix);
        assert.equal(querySelectorAll(footer, '[data-rss-control]').length, 0, suffix);
        if (suffix === '/' || suffix === '/feed/' || suffix === '/updates/') {
          const route = suffix === '/updates/' ? prefix + '/updates/rss.xml' : mainPath;
          const addresses = querySelectorAll(page, 'a[data-rss-link]').map(link => link.attributes.href);
          assert.deepEqual(addresses, [route], suffix);
          assert.equal(querySelectorAll(page, 'button[data-rss-copy]').length, 1, suffix);
        }
        const home = querySelector(page, 'header a.brand-home');
        assert.equal(home?.attributes.href, localeLinks[0], suffix);
        assert.ok(home.attributes['aria-label'] && querySelector(home, 'svg.brand-mark'));
        const links = querySelectorAll(page, 'nav[data-primary-nav] a');
        assert.deepEqual(links.map(link => link.attributes.href), localeLinks);
        if (suffix === '/subscribe/') {
          assert.equal(links.find(link => link.attributes['aria-current'] === 'page')?.attributes.href, path);
        }
      }

      const updatesPath = htmlPrefix + '/updates/';
      const updates = querySelector(html, '#project-news');
      assert.equal(querySelectorAll(updates, 'h2 a').length, 0);
      assert.equal(querySelector(updates, 'p a').attributes.href, updatesPath);
      checkFeedActions(updates, locale, locale === 'en' ? 'Project updates' : 'Новости проекта', prefix + '/updates/rss.xml');
      assert.equal(querySelectorAll(updates, 'textarea').length, 1);
      assert.ok(querySelector(html, 'details#alert-reliability summary'));
      assert.equal(querySelector(html, '#alert-reliability a').attributes.href, '#main-rss');
      const about = parse(await text(join(site, 'dist', htmlPrefix + '/about/index.html')));
      assert.equal(querySelector(about, '#alert-reliability a').attributes.href, path + '#alert-reliability');
      const licenses = querySelectorAll(about, '.note a').map(link => link.attributes.href);
      assert.ok(licenses.includes('https://github.com/21ideas-org/sec-web/blob/main/LICENSE'));
      assert.ok(licenses.includes('https://creativecommons.org/licenses/by/4.0/'));
      assert.equal(querySelector(html, `a[href="${prefix}/incidents.json"]`).attributes.href, prefix + '/incidents.json');
      const jsonDocsBase = 'https://github.com/21ideas-org/sec-web/blob/main/docs/incident-json';
      const jsonDocsLinks = querySelectorAll(html, `details a[href^="${jsonDocsBase}"]`);
      assert.deepEqual(jsonDocsLinks.map(link => link.attributes.href), [
        jsonDocsBase + (locale === 'en' ? '.en.md' : '.md'),
      ], locale);

      const rows = querySelectorAll(html, 'tbody tr');
      const ids = Object.keys(catalogue).sort();
      const languageAnchors = querySelectorAll(html, '[data-header-language-anchor]');
      assert.ok(languageAnchors.length);
      assert.deepEqual(ids.filter(id => !languageAnchors.some(link => link.attributes.href === alternate + '#' + id)), []);
      assert.deepEqual(rows.map(row => row.attributes.id).sort(), ids);
      assert.deepEqual((await readdir(join(site, 'dist', prefix, 'rss'))).sort(), ids.map(id => id + '.xml'));

      for (const row of rows) {
        const id = row.attributes.id;
        const name = productSubscriptionLabel(id, locale);
        const rowHeading = querySelector(row, 'th[scope=row]');
        assert.equal(querySelector(rowHeading, 'a').attributes.href, '#' + id);
        assert.equal(querySelector(rowHeading, 'a').children[0].value, name);
        assert.equal(querySelector(rowHeading, 'code').children[0].value, id);
        const counterpart = querySelector(rowHeading, 'noscript a');
        assert.ok(counterpart, `No static alternate for ${id} in ${locale}`);
        assert.equal(counterpart.attributes.href, alternate + '#' + id);
        assert.equal(counterpart.attributes.lang, alternateLocale);
        const coverage = querySelector(row, '[data-feed-coverage]').children[0].value;
        assert.ok(coverage.trim(), id);
        if (locale === 'en') assert.doesNotMatch(`${name} ${coverage}`, /\p{Script=Cyrillic}/u, id);
        for (const alias of catalogue[id].aliases) assert.ok(row.attributes['data-search-aliases'].includes(alias), alias);

        const feedPath = `${prefix}/rss/${id}.xml`;
        checkFeedActions(row, locale, name, feedPath);
        const { rss } = xmlParser.parse(await text(join(site, 'dist', feedPath)));
        assert.equal(rss.channel.title, 'Tower 21 · ' + name);
        assert.equal(rss.channel.language, locale);
      }
    }
  });
});

test('the published Ledger and Liana example has the same product ID in each locale’s RSS and JSON', async () => {
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site');
    const exampleId = 'liana-2026-12-12-security-alert-upd';
    await copySite(site);
    const build = buildSite(site);
    assert.equal(build.status, 0, build.stdout + build.stderr);

    for (const locale of ['ru', 'en']) {
      const prefix = locale === 'en' ? 'en/' : '';
      const { canonical, item } = rssItemFor(await text(join(site, 'dist', prefix, 'rss.xml')), exampleId, locale);
      const productXml = await text(join(site, 'dist', prefix, 'rss/ledger.xml'));
      const product = rssItemFor(productXml, exampleId, locale);
      const json = JSON.parse(await text(join(site, 'dist', prefix, 'incidents.json')));
      const entry = json.items.find(entry => entry.id === exampleId);
      assert.equal(json.version, 2);
      assert.equal(entry.url, canonical);
      assert.deepEqual(entry.productIds, ['ledger']);

      for (const xml of [item, product.item]) {
        const parsed = xmlParser.parse(xml).item;
        assert.equal(parsed.link, canonical);
        assert.equal(parsed.guid, canonical.replace('https://tower21.org', 'https://sec.21ideas.org'));
        assert.deepEqual([parsed.category].flat().filter(category => category.startsWith('product-id:')), ['product-id:ledger']);
      }
    }
  });
});
