import assert from 'node:assert/strict';
import { copyFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { buildSite, copySite, FIXTURES, frontmatter, subscriptionItems, text, withTemporaryDirectory } from './helpers/site.mjs';

async function writeEntry(directory, id, fields, body = '') {
  const header = Object.entries(fields).map(([key, value]) => key + ': ' + JSON.stringify(value)).join('\n');
  await writeFile(join(directory, id + '.md'), '---\n' + header + '\n---\n' + body);
}

function build(site, options) {
  const result = buildSite(site, options);
  assert.equal(result.status, 0, result.stdout + result.stderr);
}

async function itemsMatchingRss(site, locale) {
  const prefix = locale === 'en' ? 'en/' : '';
  const raw = await text(join(site, 'dist', prefix + 'incidents.json'));
  assert.ok(!raw.includes('PRIVATE_SENTINEL'));
  const document = JSON.parse(raw);
  assert.deepEqual(Object.keys(document).sort(), ['items', 'version']);
  assert.equal(document.version, 2);
  const rss = await subscriptionItems(site, locale);
  assert.deepEqual(document.items.map(item => item.url), rss.map(item => item.link));
  for (const [i, item] of document.items.entries()) {
    assert.equal(item.url, 'https://tower21.org/' + (prefix || 'ru/') + 'incidents/' + item.id + '/');
    assert.deepEqual((rss[i].category ?? []).filter(value => value.startsWith('product-id:')),
      item.productIds.map(id => 'product-id:' + id));
    assert.ok(!Object.hasOwn(item, 'productId'));
    const time = locale === 'en' ? item.enPublishedAt : item.pubDate;
    assert.equal(new Date(time).toUTCString(), rss[i].pubDate);
  }
  return document.items;
}

test('built incident JSON publishes the locale subscriptions and only public facts', async () => {
  await withTemporaryDirectory(async site => {
    await copySite(site, { russianIncidentIds: new Set(), emptyEnglishIncidents: true });
    build(site);
    for (const locale of ['ru', 'en']) assert.deepEqual(await itemsMatchingRss(site, locale), []);
    const ru = join(site, 'src/content/incidents');
    const en = join(site, 'src/content/en/incidents');
    await copyFile(join(FIXTURES, 'site-generated-alert-ru-en-v1.md'), join(ru, 'producer.md'));
    await copyFile(join(FIXTURES, 'site-generated-alert-en-v1.md'), join(en, 'producer.md'));
    const pubDate = '2040-09-05T23:59:58.123Z';
    const enPublishedAt = '2040-09-08T10:02:03.789Z';
    const links = [
      { label: 'Advisory', url: 'http://example.org/advisory%01?q=1&v=2' },
      { label: 'Leading tab', url: '\thttps://example.org/leading' },
      { label: 'Trailing newline', url: 'https://example.org/trailing\n' },
      { label: 'Control in path', url: 'https://example.org/report\u0001v2' },
      { label: 'DEL in path', url: 'https://example.org/report\u007fv2' },
      { label: 'Original', url: 'https://twitter.com/vendor/status/42?s=20' },
      { label: 'Duplicate', url: 'https://x.com/vendor/status/42' },
      { label: 'PRIVATE_SENTINEL', url: 'https://reader@example.org/private' },
    ];
    const common = { title: 'Update', description: '', pubDate, audience: ['all', 'holders', 'future'], product: ' bitcoIn   core ', vendor: 'Start9 / StartOS', links };
    const report = frontmatter(await text(new URL('../src/content/incidents/ghsa-malware-2026-11-17-security-alert.md', import.meta.url)));
    await writeEntry(ru, 'late', {
      ...common, fixStatus: 'unknown', urgency: ['#эксплуатируется', '#патча_нет'], parent: 'missing-root',
      reason: 'PRIVATE_SENTINEL_REASON', evidence: 'PRIVATE_SENTINEL_EVIDENCE', linkRefs: ['PRIVATE_SENTINEL_REF'],
      sourceUrl: 'https://example.org/PRIVATE_SENTINEL', telegramUrl: 'https://example.org/PRIVATE_SENTINEL',
      action: report.action, description: report.description,
      links: [...links, { label: 'PRIVATE_SENTINEL', url: 'ftp://example.org/file' }],
    }, 'PRIVATE_SENTINEL_BODY');
    const imported = JSON.parse(await text(join(site, 'src/data/en-historical-import.json'))).entries[0].slug;
    const english = { ...common, enPublishedAt, statusTags: ['future', 'patch_available'], incidentKey: 'fixture|late', hijacked: false };
    await writeEntry(en, imported, english);
    await writeEntry(en, 'late', { ...english, parent: imported, action: ' \n ' });
    await writeEntry(en, 'earlier-release', { ...english, pubDate: '2040-09-06T00:00:00.000Z', enPublishedAt: '2040-09-07T00:00:00.001Z' });
    await writeEntry(ru, 'draft', { ...common, draft: true });
    await writeEntry(ru, 'external', { ...common, external: true, sourceUrl: 'https://example.org/' });
    await writeEntry(ru, 'minimal', { title: 'Minimal', pubDate, statusTags: [], urgency: ['#патч_есть'] });
    for (const [marker, value] of [['unsafeInstruction', true], ['hijacked', true]]) {
      await writeEntry(ru, marker.toLowerCase(), { ...common, [marker]: value, product: 'Unknown Package', urgency: ['#патча_нет'] });
    }

    build(site);
    const russian = await itemsMatchingRss(site, 'ru');
    const englishItems = await itemsMatchingRss(site, 'en');
    assert.deepEqual(englishItems.map(item => item.id), ['late', 'earlier-release', 'producer']);
    assert.deepEqual(russian.map(item => item.id), ['hijacked', 'late', 'minimal', 'unsafeinstruction', 'producer']);
    const expected = { id: 'late', title: 'Update', pubDate, product: 'Bitcoin Core', productIds: ['bitcoin-core'], vendor: 'Start9', audience: ['holders'],
      links: [links[0], { label: 'x.com - vendor', url: 'https://x.com/vendor/status/42' }] };
    assert.deepEqual(russian.find(item => item.id === 'late'), {
      description: report.description.replace('node-bs58.js', 'node-bs58[.]js'),
      action: report.action.replace('node-bs58.js', 'node-bs58[.]js'),
      ...expected, url: 'https://tower21.org/ru/incidents/late/', parent: 'missing-root', statusTags: ['exploitation_confirmed'],
    });
    assert.deepEqual(englishItems[0], {
      ...expected, description: '', url: 'https://tower21.org/en/incidents/late/', enPublishedAt, parent: imported, statusTags: ['patch_available'], incidentKey: 'fixture|late',
    });
    assert.deepEqual(russian.find(item => item.id === 'minimal'), { id: 'minimal', url: 'https://tower21.org/ru/incidents/minimal/', title: 'Minimal', description: '', pubDate, audience: [], links: [], statusTags: [], productIds: [] });
    for (const marker of ['unsafeInstruction', 'hijacked']) {
      const item = russian.find(entry => entry.id === marker.toLowerCase());
      assert.equal(item[marker], true);
      assert.ok(item.description.trim() && item.action.trim(), 'warnings supply both fields even without source advice');
      assert.ok(!Object.hasOwn(item, marker === 'hijacked' ? 'unsafeInstruction' : 'hijacked'));
      assert.deepEqual(item.statusTags, marker === 'hijacked' ? ['patch_unavailable'] : []);
      assert.deepEqual(item.links, []);
      assert.equal(item.product, 'Unknown Package');
      assert.deepEqual(item.productIds, []);
    }
    for (const [items, file] of [[russian, 'site-generated-alert-ru-en-v1.md'], [englishItems, 'site-generated-alert-en-v1.md']]) {
      const source = frontmatter(await text(join(FIXTURES, file)));
      const pinned = items.find(item => item.id === 'producer');
      assert.equal(pinned.description, source.description);
      assert.equal(pinned.action, source.action);
      assert.deepEqual(pinned.productIds, ['coldcard']);
      assert.equal(pinned.parent, 'start9-2026-08-26-cln-update');
      assert.deepEqual(pinned.statusTags, ['exploitation_confirmed', 'patch_available']);
      assert.deepEqual(pinned.links, [{ label: 'coldcard.com', url: 'https://coldcard.com/security' }]);
    }
  });
});

test('real updates keep their own text when the root is in the same feed', async () => {
  await withTemporaryDirectory(async site => {
    await copySite(site);
    build(site);
    for (const locale of ['ru', 'en']) {
      const items = await itemsMatchingRss(site, locale);
      const directory = join(site, 'src/content', locale === 'en' ? 'en' : '', 'incidents');
      for (const id of ['umbrel-2026-11-11-security-alert', 'start9-2026-12-08-security-alert']) {
        const source = frontmatter(await text(join(directory, id + '.md')));
        const update = items.find(item => item.id === id);
        const root = items.find(item => item.id === source.parent);
        assert.ok(root && update && update.parent === root.id, id);
        for (const key of ['description', 'action']) {
          assert.notEqual(source[key], root[key], id);
          assert.equal(update[key], source[key], id);
        }
      }
    }
  });
});

test('editorial links connect the published Alby and Casa histories in both locales', async () => {
  const pairs = [
    ['alby-go-2027-01-02-security-alert', 'mynode-2027-01-02-security-alert'],
    ['casa-2026-12-21-security-alert-upd', 'casa-2026-12-21-security-alert'],
  ];
  await withTemporaryDirectory(async site => {
    const ids = new Set(pairs.flat());
    await copySite(site, { russianIncidentIds: ids, emptyEnglishIncidents: true });
    const english = join(site, 'src/content/en/incidents');
    for (const id of ids) {
      await copyFile(new URL(`../src/content/en/incidents/${id}.md`, import.meta.url), join(english, id + '.md'));
    }
    const path = 'src/data/incident-thread-overrides.json';
    const catalog = JSON.parse(await text(new URL('../' + path, import.meta.url)));
    const selected = Object.fromEntries(Object.entries(catalog).filter(([id]) => ids.has(id)));
    const writeOverrides = (data) => writeFile(join(site, path), JSON.stringify(data));
    const options = { now: Date.parse('2027-01-03T00:00:00.000Z') };

    await writeOverrides(selected);
    build(site, options);
    const feedBeforeRemoval = new Map();
    for (const locale of ['ru', 'en']) {
      const items = await itemsMatchingRss(site, locale);
      const directory = join(site, 'src/content', locale === 'en' ? 'en' : '', 'incidents');
      const feed = await text(join(site, 'dist', locale, 'feed/index.html'));
      const prefix = locale === 'en' ? 'en/' : '';
      const home = await text(join(site, 'dist', locale, 'index.html'));
      const stats = home.match(/(?:за год|past year)<b>(\d+)<\/b>/);
      assert.equal(Number(stats?.[1]), 2, locale);
      assert.match(home, /(?:всего|alerts)<b>4<\/b>/);
      assert.ok(home.includes('data-since="2027-01-02T03:12:07.496Z"'), locale);
      feedBeforeRemoval.set(locale, {
        items,
        rss: await text(join(site, 'dist', prefix + 'rss.xml')),
        count: Number(stats[1]),
      });
      for (const [child, parent] of pairs) {
        const update = items.find(item => item.id === child);
        const root = items.find(item => item.id === parent);
        assert.equal(update.parent, parent, child);
        assert.equal(root.parent, undefined, parent);
        assert.notEqual(update.incidentKey, root.incidentKey, child);
        for (const [item, other] of [[update, root], [root, update]]) {
          const source = frontmatter(await text(join(directory, item.id + '.md')));
          assert.equal(item.incidentKey, source.incidentKey);
          assert.equal(item.pubDate, source.pubDate.toISOString());
          const page = await text(join(site, 'dist', locale, 'incidents', item.id, 'index.html'));
          assert.ok(page.includes('class="thread"'), item.id);
          assert.ok(page.includes(`href="/${locale}/incidents/${other.id}/"`), item.id);
          if (locale === 'ru') {
            assert.equal(page, await text(join(site, 'dist/incidents', item.id, 'index.html')));
          }
        }
        const row = feed.split('<div class="row"').find(part => part.includes(`href="/${locale}/incidents/${child}/"`));
        assert.ok(row?.includes('class="upd"'), child);
      }
    }

    const removed = new Set(pairs.map(([child]) => child));
    await writeOverrides(Object.fromEntries(Object.entries(selected).filter(([id]) => !removed.has(id))));
    build(site, options);
    for (const [locale, before] of feedBeforeRemoval) {
      const prefix = locale === 'en' ? 'en/' : '';
      const home = await text(join(site, 'dist', locale, 'index.html'));
      assert.ok(home.includes('data-since="2027-01-02T03:51:49.346Z"'), locale);
      assert.match(home, new RegExp(`(?:за год|past year)<b>${before.count + 2}</b>`));
      assert.equal(await text(join(site, 'dist', prefix + 'rss.xml')), before.rss);
      const items = await itemsMatchingRss(site, locale);
      assert.deepEqual(before.items.map(item => {
        if (!removed.has(item.id)) return item;
        const { parent, ...original } = item;
        return original;
      }), items);
      for (const [child, parent] of pairs) {
        const page = await text(join(site, 'dist', locale, 'incidents', child, 'index.html'));
        assert.ok(!page.includes(`href="/${locale}/incidents/${parent}/"`), child);
      }
    }

    const [child, parent] = pairs[0];
    await rm(join(english, parent + '.md'));
    await writeOverrides(selected);
    build(site, options);
    const page = await text(join(site, 'dist/en/incidents', child, 'index.html'));
    assert.ok(page.includes(`href="/ru/incidents/${parent}/">Russian incident history</a>`));
    assert.ok(!page.includes(`href="/en/incidents/${parent}/"`));
    const enItems = await itemsMatchingRss(site, 'en');
    assert.equal(enItems.find(item => item.id === child).parent, parent);
    assert.equal(enItems.some(item => item.id === parent), false);
    const enHome = await text(join(site, 'dist/en/index.html'));
    assert.match(enHome, /past year<b>2<\/b>/);
    assert.match(enHome, /alerts<b>3<\/b>/);
    assert.ok(enHome.includes('data-since="2027-01-02T03:12:07.496Z"'));
  });
});

test('real reviewed alerts retain zero, two or three IDs and the historical EN exclusion', async () => {
  const cases = new Map([
    ['bitcoin-knots-2026-10-28-security-alert', []],
    ['bitcoin-dev-2026-11-11-security-alert', ['bitcoin-core', 'mining']],
    ['aqua-2026-09-16-security-alert', ['aqua-wallet', 'swaps']],
    ['specter-2026-09-01-security-alert-upd2', ['specter', 'phoenix', 'external-services']],
  ]);
  await withTemporaryDirectory(async site => {
    await copySite(site, { russianIncidentIds: new Set(cases.keys()), emptyEnglishIncidents: true });
    for (const slug of cases.keys()) {
      await copyFile(new URL('../src/content/en/incidents/' + slug + '.md', import.meta.url),
        join(site, 'src/content/en/incidents', slug + '.md'));
    }
    build(site);
    const russian = await itemsMatchingRss(site, 'ru');
    for (const [slug, ids] of cases) {
      assert.deepEqual(russian.find(item => item.id === slug)?.productIds, ids, slug);
    }
    // Of these four translations, only the Bitcoin Core mining advisory was announced in EN.
    const english = await itemsMatchingRss(site, 'en');
    assert.deepEqual(english.map(item => item.id), ['bitcoin-dev-2026-11-11-security-alert']);
    for (const item of english) assert.deepEqual(item.productIds, cases.get(item.id));
  });
});
