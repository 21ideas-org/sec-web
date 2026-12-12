import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { XMLParser } from 'fast-xml-parser';
import { parse } from 'ultrahtml';
import { querySelector, querySelectorAll } from 'ultrahtml/selector';
import catalogue from '../src/data/product-subscriptions.json' with { type: 'json' };
import { productSubscriptionLabel } from '../src/product-subscriptions.ts';
import { buildSite, copySite, rssItemFor, text, withTemporaryDirectory } from './helpers/site.mjs';

const origin = 'https://sec.21ideas.org';
const xmlParser = new XMLParser();

function checkFeedActions(container, locale, name, path) {
  const expectedUrl = origin + path;
  const xml = querySelector(container, 'a[data-feed-xml]');
  assert.equal(xml.attributes.href, path, name);
  assert.equal(xml.attributes['aria-label'], locale === 'ru'
    ? `Открыть RSS — ${name}`
    : `Open RSS — ${name}`);
  const copy = querySelector(container, 'button[data-feed-copy]');
  assert.equal(copy.attributes['aria-label'], locale === 'ru'
    ? `Копировать RSS-адрес — ${name}`
    : `Copy RSS URL — ${name}`);
  assert.ok('hidden' in copy.attributes, name);

  const address = querySelector(container, 'details textarea[readonly]');
  assert.equal(address.children[0].value, expectedUrl, name);
}

test('both subscription guides render a manual URL and a matching XML link for every registry ID', async () => {
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site');
    await copySite(site);
    const build = buildSite(site);
    assert.equal(build.status, 0, build.stdout + build.stderr);

    for (const locale of ['ru', 'en']) {
      const prefix = locale === 'en' ? '/en' : '';
      const path = prefix + '/subscribe/';
      const alternateLocale = locale === 'en' ? 'ru' : 'en';
      const alternate = locale === 'en' ? '/subscribe/' : '/en/subscribe/';
      const html = parse(await text(join(site, 'dist', path, 'index.html')));
      assert.equal(querySelector(html, 'html').attributes.lang, locale);
      assert.equal(querySelector(html, 'link[rel=canonical]').attributes.href, origin + path);
      assert.equal(querySelector(html, `link[hreflang=${alternateLocale}]`).attributes.href, origin + alternate);
      assert.equal(querySelector(html, 'a[data-language-switch]').attributes.href, alternate);
      const mainPath = prefix + '/rss.xml';
      assert.equal(querySelector(html, 'link[type="application/rss+xml"]').attributes.href, origin + mainPath);
      assert.equal(xmlParser.parse(await text(join(site, 'dist', mainPath))).rss.channel.language, locale);
      checkFeedActions(querySelector(html, '#main-rss'), locale, locale === 'en' ? 'Main feed' : 'Общая лента', mainPath);

      const localeLinks = locale === 'en'
        ? ['/en/', '/en/feed', '/en/subscribe/', '/en/support', '/en/about', '/en/sources']
        : ['/', '/feed', '/subscribe/', '/support', '/about'];
      for (const suffix of ['/', '/feed/', '/subscribe/', '/updates/', '/about/']) {
        const page = parse(await text(join(site, 'dist', prefix + suffix, 'index.html')));
        const links = querySelectorAll(page, 'nav[data-primary-nav] a');
        assert.deepEqual(links.map(link => link.attributes.href), localeLinks);
        if (suffix === '/subscribe/') {
          assert.equal(links.find(link => link.attributes['aria-current'] === 'page')?.attributes.href, path);
        }
      }

      const updatesPath = prefix + '/updates/';
      const updates = querySelector(html, '#project-news');
      assert.equal(querySelector(updates, 'h2 a').attributes.href, updatesPath);
      checkFeedActions(updates, locale, locale === 'en' ? 'Project updates' : 'Новости проекта', updatesPath + 'rss.xml');
      assert.equal(querySelector(updates, 'textarea[data-page-address]').children[0].value, origin + updatesPath);
      assert.equal(querySelector(html, 'a[href="#product-feeds"]').attributes.href, '#product-feeds');
      assert.equal(querySelector(html, '#alert-reliability a').attributes.href, '#main-rss');
      const about = parse(await text(join(site, 'dist', prefix + '/about/index.html')));
      assert.equal(querySelector(about, '#alert-reliability a').attributes.href, path + '#alert-reliability');
      assert.equal(querySelector(html, `a[href="${prefix}/incidents.json"]`).attributes.href, prefix + '/incidents.json');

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
        assert.equal(rss.channel.title, 'Bitcoin Security Watcher · ' + name);
        assert.equal(rss.channel.language, locale);
      }
    }
  });
});

test('the published Ledger and Liana example has the same product ID in each locale’s RSS and JSON', async () => {
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site');
    const exampleId = 'liana-2026-12-12-security-alert-upd';
    // Keep the real incident in the RU 50-entry window as the corpus grows.
    const russianIncidentIds = new Set(['liana-2026-12-12-security-alert', exampleId]);
    await copySite(site, { russianIncidentIds });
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
        assert.equal(parsed.guid, canonical);
        assert.deepEqual([parsed.category].flat().filter(category => category.startsWith('product-id:')), ['product-id:ledger']);
      }
    }
  });
});
