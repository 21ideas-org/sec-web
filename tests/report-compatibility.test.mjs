import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { XMLParser } from 'fast-xml-parser';
import { unescape } from 'html-escaper';
import { parse, TEXT_NODE } from 'ultrahtml';
import { querySelector as one, querySelectorAll as all } from 'ultrahtml/selector';
import products from '../src/data/product-subscriptions.json' with { type: 'json' };
import { buildSite, copySite, FIXTURES, frontmatter, text, withTemporaryDirectory } from './helpers/site.mjs';

const root = 'bitaxe-lab-2031-01-10-security-alert';
const update = 'bitaxe-lab-2031-01-11-security-alert';
// See fixtures/report-compatibility/reproduce.mjs for pinned, offline producer inputs.
const hashes = {
  ru: {
    [root]: 'c4d63bd7848a6f2db3a75822212b18a2e8d1e40ee929233b72f0cba1517e5e1e',
    [update]: '895e7388743de1560c6dea19ebfa14f8b9888dafb3d2f4f5ee59126bf9e4cc94',
  },
  en: {
    [root]: 'd233674661054f96bf8e21873658dcf13595129502dbc81f389c55eae2822613',
    [update]: '00e6f731ef9261616d370c2e09e2d437428ac70afe51deb2f2a629546544d2a2',
  },
};
const origin = 'https://tower21.org';
const prefix = locale => locale === 'en' ? '/en' : '';
const path = (locale, id) => prefix(locale) + '/incidents/' + id + '/';
const htmlPath = (locale, id) => (locale === 'ru' ? '/ru' : '') + path(locale, id);
const privateFields = /PRIVATE_|unselected\.invalid|linkRefs|instructionEvidence|primarySourceUrl|leaseOwner|\breason\b/;
const parser = new XMLParser({
  ignoreAttributes: false, trimValues: false, parseTagValue: false,
  isArray: tag => tag === 'item' || tag === 'category',
});
const labels = {
  ru: { action: 'Что делать', source: 'Источник', sources: 'Источники', patch: 'Патч есть', audience: 'Разработчики' },
  en: { action: 'Actions to take', source: 'Source', sources: 'Sources', patch: 'Patch available', audience: 'Developers' },
};

async function install(site, locale, id) {
  const file = id + '.md';
  const bytes = await readFile(join(FIXTURES, 'report-compatibility', locale, file));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), hashes[locale][id], locale + '/' + id);
  assert.doesNotMatch(bytes.toString(), privateFields);
  await writeFile(join(site, 'src/content', prefix(locale), 'incidents', file), bytes, { flag: 'wx' });
  const data = frontmatter(bytes.toString());
  assert.equal(data.parent, id === update ? root : undefined);
  assert.equal(data.incidentKey, 'bitaxe-lab|dashboard');
  assert.equal(data.product, 'Bitaxe');
  assert.equal(Boolean(data.action), id === update);
  return {
    id, url: origin + path(locale, id), title: data.title, description: data.description,
    ...(data.action && { action: data.action }), pubDate: data.pubDate.toISOString(),
    ...(locale === 'en' && { enPublishedAt: data.enPublishedAt }),
    ...(data.parent && { parent: data.parent }), incidentKey: data.incidentKey,
    statusTags: data.statusTags, audience: data.audience, links: data.links,
    product: data.product, vendor: data.vendor, productIds: ['bitaxe', 'mining'],
  };
}

function build(site) {
  const result = buildSite(site);
  assert.equal(result.status, 0, result.stdout + result.stderr);
}

function checkPublic(raw, locale) {
  assert.doesNotMatch(raw, privateFields);
  assert.doesNotMatch(raw, locale === 'ru'
    ? /The Bitaxe test rig|Bitaxe lab dashboard|Before resuming|If the timestamps/
    : /Учебный стенд|На стенде Bitaxe|Прежде чем возобновить|Если отметки расходятся/);
}

const visible = node => node.type === TEXT_NODE ? unescape(node.value) : node.children.map(visible).join('');
const texts = (node, selector) => all(node, selector).map(visible);
const links = (node, selector) => all(node, selector).map(a => ({ label: visible(a), url: unescape(a.attributes.href) }));

async function checkPage(site, locale, entry, { paired = false, thread = [] } = {}) {
  const { id, title, description, action, pubDate, parent } = entry;
  const canonical = htmlPath(locale, id);
  const raw = await text(join(site, 'dist', canonical, 'index.html'));
  if (locale === 'ru') {
    assert.equal(await text(join(site, 'dist', path(locale, id), 'index.html')), raw);
  }
  checkPublic(raw, locale);
  assert.ok(!raw.includes(entry.incidentKey));
  const page = parse(raw);
  assert.equal(one(page, 'html').attributes.lang, locale);
  assert.equal(one(page, 'link[rel=canonical]').attributes.href, origin + canonical);
  assert.equal(one(page, 'meta[property="article:published_time"]').attributes.content, pubDate);
  const alternates = all(page, 'link[hreflang]').map(({ attributes: a }) => [a.hreflang, a.href]);
  assert.deepEqual(alternates.sort(), paired ? ['en', 'ru'].map(lang => [lang, origin + htmlPath(lang, id)]) : []);
  const date = new Date(pubDate).toLocaleDateString(locale === 'en' ? 'en-GB' : 'ru-RU',
    { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).replace(/\s*г\.$/, '');
  const article = one(page, 'article');
  assert.deepEqual(texts(article, '.when'), [date]);
  assert.deepEqual(texts(article, '.eyebrow'), [entry.product + ' · ' + entry.vendor]);
  assert.deepEqual(texts(article, '.aud-link'), [labels[locale].audience]);
  assert.deepEqual(texts(article, '.u'), entry.statusTags.includes('patch_available') ? [labels[locale].patch] : []);
  assert.deepEqual(texts(article, 'h1'), [title]);
  const body = all(article, 'article > p:not(.up-of)');
  assert.deepEqual(body.map(visible), description.split('\n\n'));
  assert.equal(all(article, '.action').length, action ? 1 : 0);
  assert.deepEqual(texts(article, '.action .k'), action ? [labels[locale].action] : []);
  assert.deepEqual(texts(article, '.action p'), action?.split('\n\n') ?? []);
  assert.deepEqual(links(article, '.links a'), entry.links);
  for (const node of [...body, ...all(article, '.action'), one(article, 'h1')]) {
    assert.equal(all(node, 'a').length, 0, 'unexpected link in prose');
  }
  const localRoot = thread.find(post => post.id === parent);
  assert.deepEqual(links(article, '.up-of a'), parent ? [{
    url: htmlPath(localRoot ? locale : 'ru', parent), label: localRoot?.title ?? 'Russian incident history',
  }] : []);
  const titles = all(article, '.thread li').map(li => visible(one(li, 'a') ?? one(li, '.self')));
  assert.deepEqual(titles, thread.map(post => post.title));
  assert.deepEqual(links(article, '.thread a'),
    thread.filter(post => post.id !== id).map(post => ({ label: post.title, url: htmlPath(locale, post.id) })));
}

async function rss(file, locale) {
  const xml = await text(file);
  checkPublic(xml, locale);
  assert.ok(!xml.includes('bitaxe-lab|dashboard'));
  const channel = parser.parse(xml).rss.channel;
  assert.equal(channel.language, locale);
  return channel.item;
}

function checkItem(item, entry, locale) {
  const { title, description, action, url, pubDate, enPublishedAt, product, vendor, productIds } = entry;
  const label = labels[locale];
  assert.equal(item.link, url);
  assert.deepEqual(item.guid, { '#text': url.replace('https://tower21.org', 'https://sec.21ideas.org'), '@_isPermaLink': 'true' });
  assert.equal(item.pubDate, new Date(enPublishedAt ?? pubDate).toUTCString());
  assert.equal(item.title, title);
  assert.equal(item.description, description);
  assert.deepEqual(item.category, [
    ...(entry.statusTags.includes('patch_available') ? [label.patch] : []), label.audience,
    'product:' + product, 'vendor:' + vendor, ...productIds.map(id => 'product-id:' + id),
  ]);
  const content = parse(item['content:encoded']);
  const paragraphs = description.split('\n\n');
  if (action) paragraphs.push(...(label.action + ': ' + action).split('\n\n'));
  paragraphs.push(entry.links.length === 1 ? label.source + ': ' + entry.links[0].label : label.sources + ':');
  assert.deepEqual(texts(content, 'p'), paragraphs, url);
  assert.deepEqual(links(content, 'a'), entry.links);
}

async function checkFeeds(site, locale, entries) {
  const dist = join(site, 'dist', prefix(locale));
  const json = await text(join(dist, 'incidents.json'));
  checkPublic(json, locale);
  assert.deepEqual(JSON.parse(json), { version: 2, items: entries });
  const general = await rss(join(dist, 'rss.xml'), locale);
  assert.equal(general.length, entries.length);
  entries.forEach((entry, i) => checkItem(general[i], entry, locale));

  for (const id of Object.keys(products)) {
    const feed = await rss(join(dist, 'rss', id + '.xml'), locale);
    const matching = general.filter((_, i) => entries[i].productIds.includes(id));
    if (matching.length) assert.deepEqual(feed, matching, locale + '/' + id);
    else {
      const intro = origin + prefix(locale) + '/rss/' + id + '.xml';
      assert.deepEqual(feed.map(item => item.link), [intro]);
      assert.deepEqual(feed[0].guid, { '#text': intro.replace('https://tower21.org', 'https://sec.21ideas.org'), '@_isPermaLink': 'true' });
      assert.equal(feed[0]['content:encoded'], undefined);
    }
  }
}

test('full reports survive a late counterpart in either locale and a late English root', async () => {
  await withTemporaryDirectory(async site => {
    await copySite(site, { emptyEnglishIncidents: true, russianIncidentIds: new Set() });
    const ruRoot = await install(site, 'ru', root);
    const enUpdate = await install(site, 'en', update);
    build(site);
    for (const [locale, entry, missing] of [['ru', ruRoot, update], ['en', enUpdate, root]]) {
      assert.equal(existsSync(join(site, 'dist', path(locale, missing), 'index.html')), false);
      if (locale === 'ru') assert.equal(existsSync(join(site, 'dist', htmlPath(locale, missing), 'index.html')), false);
      await checkPage(site, locale, entry);
      await checkFeeds(site, locale, [entry]);
    }

    const ruUpdate = await install(site, 'ru', update);
    const enRoot = await install(site, 'en', root);
    build(site);
    for (const [locale, first, next] of [['ru', ruRoot, ruUpdate], ['en', enRoot, enUpdate]]) {
      // History follows the incident chronology. The EN root was released last.
      const thread = [first, next];
      for (const entry of thread) await checkPage(site, locale, entry, { paired: true, thread });
      await checkFeeds(site, locale, locale === 'ru' ? [next, first] : [first, next]);
    }
  });
});

test('a conflicting RU product can move an existing English report between subscriptions', async () => {
  await withTemporaryDirectory(async site => {
    await copySite(site, { emptyEnglishIncidents: true, russianIncidentIds: new Set() });
    const en = await install(site, 'en', root);
    build(site);
    await checkFeeds(site, 'en', [en]);

    // Deliberately inconsistent reader input. Real paired renderers must agree.
    // Today RU metadata wins for IDs, even though the English page still says Bitaxe.
    const ru = frontmatter(await text(join(FIXTURES, 'report-compatibility/ru', root + '.md')));
    const conflict = { ...ru, product: 'Coinos', reason: 'PRIVATE_REASON', instructionEvidence: 'PRIVATE_EVIDENCE' };
    await writeFile(join(site, 'src/content/incidents', root + '.md'),
      '---\n' + JSON.stringify(conflict) + '\n---\n', { flag: 'wx' });
    build(site);
    await checkFeeds(site, 'en', [{ ...en, productIds: ['coinos'] }]);
    await checkPage(site, 'en', en, { paired: true });
    for (const file of ['rss.xml', 'rss/coinos.xml', 'incidents.json', path('ru', root) + 'index.html']) {
      checkPublic(await text(join(site, 'dist', file)), 'ru');
    }
  });
});
