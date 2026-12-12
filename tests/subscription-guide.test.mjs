import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { XMLParser } from 'fast-xml-parser';
import { parse } from 'ultrahtml';
import { querySelector, querySelectorAll } from 'ultrahtml/selector';
import catalogue from '../src/data/product-subscriptions.json' with { type: 'json' };
import { productSubscriptionLabel } from '../src/product-subscriptions.ts';
import { buildSite, copySite, text, withTemporaryDirectory } from './helpers/site.mjs';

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

      const rows = querySelectorAll(html, 'tbody tr');
      const ids = Object.keys(catalogue).sort();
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
