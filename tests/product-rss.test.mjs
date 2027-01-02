import assert from 'node:assert/strict';
import { cp, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { XMLParser } from 'fast-xml-parser';
import historicalImport from '../src/data/en-historical-import.json' with { type: 'json' };
import catalogue from '../src/data/product-subscriptions.json' with { type: 'json' };
import { publicationProductIds } from '../src/product-subscriptions.ts';
import { buildSite, copySite, corpus, REPOSITORY, text, withTemporaryDirectory } from './helpers/site.mjs';

const ORIGIN = 'https://tower21.org';
const LAUNCH_DATE = new Date('2026-12-12T00:00:00.000Z');
const EN_TOPIC_NAMES = {
  'chain-indexers': 'Block Explorers and Indexers',
  dependencies: 'Dependencies and Third-Party Integrations',
  'external-services': 'Other Apps and Services',
  'lightning-protocol': 'Lightning Protocol',
  mining: 'Mining and Pools',
  'platform-security': 'Platform Security',
  swaps: 'Swap Services',
};
const INTRO_DESCRIPTIONS = {
  ru: 'На момент запуска этой ленты оповещений по теме ещё не было. Добавьте ленту в RSS-ридер, чтобы получать новые оповещения.',
  en: 'There were no alerts for this topic when the feed launched. Add this feed to your RSS reader to follow future alerts.',
};
const HISTORICAL = new Set(historicalImport.entries.map(({ slug }) => slug));
const prefixFor = locale => locale === 'ru' ? '' : 'en/';
const itemSlug = item => item.link.split('/').at(-2);
const xmlParser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  trimValues: false,
  isArray: tag => tag === 'item' || tag === 'category',
});

async function readFeed(path) {
  const xml = await text(path);
  const { rss } = xmlParser.parse(xml);
  assert.equal(rss?.['@_version'], '2.0', path);
  return { xml, channel: rss.channel };
}

function verifyIntro(items, locale, name, url) {
  assert.deepEqual(items, [{
    title: locale === 'ru' ? `О ленте «${name}»` : `About the ${name} feed`,
    description: INTRO_DESCRIPTIONS[locale],
    link: url,
    guid: { '#text': url.replace('https://tower21.org', 'https://sec.21ideas.org'), '@_isPermaLink': 'true' },
    pubDate: LAUNCH_DATE.toUTCString(),
  }], url);
}

function runBuild(site, now) {
  const build = buildSite(site, { now });
  assert.equal(build.status, 0, build.stdout + build.stderr);
}

test('the registry generates exactly the bilingual product feeds with complete ordered localized history', async t => {
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site');
    await copySite(site);
    runBuild(site);
    const dist = join(site, 'dist');
    const originals = (await corpus(join(site, 'src/content/incidents'))).filter(({ data }) => !data.draft && !data.external);
    const russianBySlug = new Map(originals.map(({ id, data }) => [id, data]));
    const editions = { ru: originals, en: await corpus(join(site, 'src/content/en/incidents')) };
    assert.deepEqual(publicationProductIds('unreviewed-mcp-alert', 'mcp server packages'), []);
    const productIds = Object.keys(catalogue).sort();
    const services = new Set();
    let largestFeed = { bytes: 0 };
    let mostItems = { count: 0 };
    for (const locale of ['ru', 'en']) {
      const prefix = prefixFor(locale);
      const rssDir = join(dist, prefix, 'rss');
      assert.deepEqual((await readdir(rssDir)).sort(), productIds.map(id => id + '.xml'));
      for (const unknown of ['bitcoin-knots', 'bitcoind', 'BTCPay', 'not-in-registry']) {
        assert.equal(existsSync(join(rssDir, unknown + '.xml')), false);
      }

      const posts = editions[locale].map(({ id, data }) => ({
        id,
        data,
        productIds: publicationProductIds(id, (russianBySlug.get(id) ?? data).product),
        date: locale === 'en' && !HISTORICAL.has(id) ? new Date(data.enPublishedAt) : data.pubDate,
      })).sort((a, b) => b.date - a.date || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
      const home = locale === 'en' ? ORIGIN + '/' : ORIGIN + '/ru/';
      const { channel: mainChannel } = await readFeed(join(dist, prefix, 'rss.xml'));
      assert.equal(mainChannel.link, home);
      const main = mainChannel.item;
      const json = JSON.parse(await text(join(dist, prefix, 'incidents.json')));
      if (locale === 'ru') {
        const expectedIds = posts.map(post => post.id);
        assert.deepEqual(main.map(itemSlug), expectedIds);
        assert.deepEqual(json.items.map(item => item.id), expectedIds);
      }
      const mainItems = new Map(main.map(item => [itemSlug(item), item]));
      const restored = new Map([
        ['coinos-2026-12-14-security-alert', ['coinos']],
        ['coinos-2026-12-14-security-alert-upd', ['coinos']],
        ['liana-2026-12-14-security-alert', ['ledger', 'liana']],
        ['casa-2026-12-21-security-alert', ['casa']],
        ['casa-2026-12-21-security-alert-upd', ['casa']],
        ['keystone-2026-12-21-security-alert-upd', ['platform-security']],
        ['umbrel-2026-12-18-security-alert', ['umbrel', 'dependencies']],
        ['bitbox02-2026-12-21-security-alert', ['bitbox']],
        ['keystone-2026-12-21-security-alert', ['keystone']],
        ['ghsa-malware-2026-12-31-security-alert', ['dependencies']],
        ['alby-go-2027-01-02-security-alert', ['alby']],
        ['mynode-2027-01-02-security-alert', ['alby']],
      ]);
      const mcpReview = 'stacker-news-security-2027-01-01-security-alert';
      const hasMcpReview = locale === 'ru' || editions.en.some(post => post.id === mcpReview);
      assert.equal(main.filter(item => itemSlug(item) === mcpReview).length, hasMcpReview ? 1 : 0);
      assert.equal(json.items.filter(item => item.id === mcpReview).length, hasMcpReview ? 1 : 0);
      if (hasMcpReview) restored.set(mcpReview, ['dependencies']);
      for (const [slug, ids] of restored) {
        assert.deepEqual(json.items.find(item => item.id === slug)?.productIds, ids, slug);
        assert.deepEqual(mainItems.get(slug).category.filter(value => value.startsWith('product-id:')),
          ids.map(id => 'product-id:' + id), slug);
      }
      const seen = new Set();
      const empty = [];

      for (const id of productIds) {
        const path = join(rssDir, id + '.xml');
        const { xml, channel } = await readFeed(path);
        const url = `${ORIGIN}/${prefix}rss/${id}.xml`;
        const name = locale === 'en' ? EN_TOPIC_NAMES[id] ?? catalogue[id].name : catalogue[id].name;
        assert.equal(channel.link, home, url);
        assert.equal(channel.language, locale, url);
        assert.equal(channel.title, 'Tower 21 · ' + name, url);
        assert.ok(channel.description.includes(name), url);
        if (locale === 'en') assert.doesNotMatch(channel.title + channel.description, /\p{Script=Cyrillic}/u, url);

        const items = channel.item;
        for (const [slug, ids] of restored) {
          assert.equal(items.filter(item => itemSlug(item) === slug).length, ids.includes(id) ? 1 : 0, url + ' ' + slug);
        }
        const expected = posts.filter(post => post.productIds.includes(id));
        const bytes = Buffer.byteLength(xml);
        if (bytes > largestFeed.bytes) largestFeed = { url, bytes, count: items.length };
        if (items.length > mostItems.count) mostItems = { url, count: items.length };
        if (!expected.length) {
          verifyIntro(items, locale, name, url);
          assert.ok(!services.has(items[0].guid['#text']), url);
          services.add(items[0].guid['#text']);
          empty.push(id);
          continue;
        }
        assert.deepEqual(items.map(itemSlug), expected.map(post => post.id), url);
        for (const [index, post] of expected.entries()) {
          const item = items[index];
          const permalink = `${ORIGIN}/${prefix || 'ru/'}incidents/${post.id}/`;
          seen.add(post.id);
          assert.equal(item.link, permalink);
          assert.deepEqual(item.guid, { '#text': `https://sec.21ideas.org/${prefix}incidents/${post.id}/`, '@_isPermaLink': 'true' });
          assert.ok(existsSync(join(dist, new URL(item.link).pathname, 'index.html')), permalink);
          if (locale === 'ru') {
            assert.ok(existsSync(join(dist, 'incidents', post.id, 'index.html')), `Legacy page for ${permalink}`);
          }
          assert.equal(item.pubDate, post.date.toUTCString(), permalink);
          assert.deepEqual(item.category.filter(category => category.startsWith('product-id:')),
            post.productIds.map(productId => 'product-id:' + productId), permalink);
          if (post.data.description || post.data.action || post.data.links?.length) {
            assert.ok(item['content:encoded'], permalink);
          }
          if (mainItems.has(post.id)) assert.deepEqual(item, mainItems.get(post.id), permalink);
        }
      }

      assert.deepEqual(seen, new Set(posts.filter(post => post.productIds.length).map(post => post.id)));
      const knots = 'bitcoin-knots-2026-10-28-security-alert';
      assert.deepEqual(posts.find(post => post.id === knots).productIds, []);
      assert.ok(!seen.has(knots));
      const core = posts.find(post => post.id === 'bitcoin-core-2026-11-10-security-alert-upd2');
      assert.deepEqual(core.productIds, ['bitcoin-core', 'mining']);
      const ties = ['ghsa-malware-2026-11-17-security-alert', 'ghsa-malware-2026-11-17-security-alert-upd'];
      const tiedPosts = posts.filter(post => ties.includes(post.id));
      assert.deepEqual(tiedPosts.map(post => post.id), ties);
      assert.equal(tiedPosts[0].date.valueOf(), tiedPosts[1].date.valueOf());
      assert.ok(tiedPosts.every(post => post.productIds.includes('dependencies')));
      if (locale === 'en') {
        assert.ok(posts.some(post => seen.has(post.id) && !mainItems.has(post.id) && HISTORICAL.has(post.id)));
        const id = 'umbrel-2026-08-27-cln-update';
        const product = (await readFeed(join(rssDir, 'umbrel.xml'))).channel.item.find(item => itemSlug(item) === id);
        assert.equal(product.title, editions.en.find(post => post.id === id).data.title);
        assert.notEqual(product.title, russianBySlug.get(id).title);
      }
      const unsafe = posts.filter(post => post.data.unsafeInstruction === true).length;
      const hijacked = posts.filter(post => post.data.hijacked === true).length;
      t.diagnostic(`${locale}: ${posts.length} publications, ${empty.length} intro-only feeds (${empty.join(', ')})`);
      t.diagnostic(`${locale} live flags: unsafeInstruction=${unsafe}, hijacked=${hijacked}`);
    }
    t.diagnostic('Largest product RSS by bytes: ' + JSON.stringify(largestFeed));
    t.diagnostic('Largest product RSS by items: ' + JSON.stringify(mostItems));
  });
});

test('the first real publication replaces the stable product intro even with an older timestamp', async () => {
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site');
    await copySite(site, { emptyEnglishIncidents: true, russianIncidentIds: new Set() });
    const id = 'umbrel';
    const slug = 'umbrel-2026-08-27-cln-update';
    const paths = ['ru', 'en'].map(locale => join(site, 'dist', prefixFor(locale), 'rss', id + '.xml'));

    runBuild(site, LAUNCH_DATE.valueOf());
    const first = await Promise.all(paths.map(readFeed));
    for (const [index, locale] of ['ru', 'en'].entries()) {
      verifyIntro(first[index].channel.item, locale, 'Umbrel', `${ORIGIN}/${prefixFor(locale)}rss/${id}.xml`);
    }
    runBuild(site, LAUNCH_DATE.valueOf() + 86400_000);
    assert.deepEqual(await Promise.all(paths.map(text)), first.map(({ xml }) => xml));

    for (const locale of ['ru', 'en']) {
      const file = `src/content/${prefixFor(locale)}incidents/${slug}.md`;
      await cp(join(REPOSITORY, file), join(site, file));
    }
    runBuild(site);
    const date = (await corpus(join(site, 'src/content/incidents')))[0].data.pubDate;
    assert.ok(date < LAUNCH_DATE);
    for (const [index, locale] of ['ru', 'en'].entries()) {
      const { channel } = await readFeed(paths[index]);
      const permalink = `${ORIGIN}/${prefixFor(locale) || 'ru/'}incidents/${slug}/`;
      assert.equal(channel.item.length, 1);
      assert.equal(channel.item[0].link, permalink);
      assert.deepEqual(channel.item[0].guid, { '#text': `https://sec.21ideas.org/${prefixFor(locale)}incidents/${slug}/`, '@_isPermaLink': 'true' });
      assert.equal(channel.item[0].pubDate, date.toUTCString());
    }
  });
});
