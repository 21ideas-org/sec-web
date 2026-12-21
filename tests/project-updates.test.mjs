import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { XMLParser } from 'fast-xml-parser';
import { parse } from 'ultrahtml';
import { querySelector } from 'ultrahtml/selector';
import { buildSite, copySite, text, withTemporaryDirectory } from './helpers/site.mjs';

const origin = 'https://tower21.org';
const publishedAt = '2026-12-12T23:55:00.000Z';
const now = Date.parse('2026-12-13T00:00:00.000Z');
const locales = {
  ru: {
    prefix: '',
    index: '/ru/updates/',
    feedIndex: '/updates/',
    other: '/en/updates/',
    empty: 'Новостей пока нет',
    intro: 'О ленте новостей проекта',
    introText: 'Здесь я рассказываю о новых подписках, изменениях адресов лент и других обновлениях проекта. Добавьте ленту в RSS-ридер, чтобы следить за новостями.',
    title: 'Новости проекта',
  },
  en: {
    prefix: '/en',
    index: '/en/updates/',
    feedIndex: '/en/updates/',
    other: '/ru/updates/',
    empty: 'No project updates yet',
    intro: 'About this project feed',
    introText: 'Follow this feed for new subscriptions, changes to feed URLs and other project news. Add it to your RSS reader to receive updates.',
    title: 'Project updates',
  },
};
const parser = new XMLParser({
  ignoreAttributes: false,
  trimValues: false,
  parseTagValue: false,
  isArray: (tag) => tag === 'item',
});

function article({ title, summary, pubDate = publishedAt, draft, extra = '' }, body) {
  return [
    '---',
    'title: ' + JSON.stringify(title),
    'summary: ' + JSON.stringify(summary),
    'pubDate: ' + JSON.stringify(pubDate),
    ...(draft === undefined ? [] : ['draft: ' + draft]),
    extra,
    '---',
    '',
    body,
  ].join('\n');
}

function directory(site, locale) {
  return join(site, 'src/content' + locales[locale].feedIndex);
}

async function writeArticle(site, locale, slug, value) {
  const path = join(directory(site, locale), slug + '.md');
  await mkdir(join(path, '..'), { recursive: true });
  await writeFile(path, value);
}

async function firstArticle(locale) {
  const draftDir = process.env.PROJECT_UPDATES_TEST_DRAFTS;
  if (draftDir) return text(join(draftDir, locale + '.md'));
  const { prefix } = locales[locale];
  return article({
    title: locale === 'ru' ? 'Проверка подписки' : 'Subscription check',
    summary: locale === 'ru' ? 'Подписка на отдельные темы' : 'Subscriptions for individual topics',
  }, `[RSS](/rss.xml) · [Subscribe](${origin}${prefix}/subscribe/) · **${locale}**`);
}

function build(site, clock = now) {
  const result = buildSite(site, { now: clock });
  assert.equal(result.status, 0, result.stdout + result.stderr);
}

function output(site, route) {
  return text(join(site, 'dist' + route + (route.endsWith('/') ? 'index.html' : '')));
}

async function readFeed(site, locale) {
  const { index, feedIndex, title } = locales[locale];
  const xml = await output(site, feedIndex + 'rss.xml');
  const { channel } = parser.parse(xml).rss;
  assert.equal(channel.language, locale);
  assert.equal(channel.link, origin + index);
  assert.ok(channel.title.startsWith(title));
  return { xml, items: channel.item };
}

async function checkPage(site, locale, path, counterpart, paired) {
  const { feedIndex, title } = locales[locale];
  const html = await output(site, path);
  if (locale === 'ru') assert.equal(await output(site, path.slice('/ru'.length)), html);
  const opposite = locale === 'ru' ? 'en' : 'ru';
  assert.ok(html.includes(`<html lang="${locale}">`));
  assert.ok(html.includes(`rel="canonical" href="${origin + path}"`));
  assert.ok(html.includes(`rel="alternate" type="application/rss+xml" title="${title}`));
  assert.match(html, new RegExp(`<link rel="alternate" type="application/rss\\+xml"[^>]*href="${origin + feedIndex}rss\\.xml"`));
  assert.match(html, new RegExp(`<a [^>]*href="${feedIndex}rss\\.xml"`));
  const content = querySelector(parse(html), 'main');
  const rss = querySelector(content, 'a[data-rss-link]');
  assert.ok(rss, feedIndex);
  assert.equal(rss.attributes.href, feedIndex + 'rss.xml');
  assert.equal(querySelector(content, '[data-rss-manual] textarea').children[0].value, origin + feedIndex + 'rss.xml');
  assert.ok('hidden' in querySelector(content, 'button[data-rss-copy]').attributes);
  assert.ok(html.includes(`data-language-switch href="${counterpart}"`));
  assert.equal(html.includes(`hreflang="${locale}" href="${origin + path}"`), paired);
  assert.equal(html.includes(`hreflang="${opposite}" href="${origin + counterpart}"`), paired);
  assert.equal(html.includes('data-counterpart="true"'), paired);
  return html;
}

function checkIdentity(item, permalink, legacyPath, pubDate) {
  assert.equal(item.link, permalink);
  assert.deepEqual(item.guid, { '#text': 'https://sec.21ideas.org' + legacyPath, '@_isPermaLink': 'true' });
  assert.equal(item.pubDate, new Date(pubDate).toUTCString());
}

async function incidentSnapshot(site) {
  const dist = join(site, 'dist');
  const incidentPaths = /^(en\/)?(?:incidents\/.*\.html|incidents\.json|rss\.xml|index\.html|feed\/index\.html)$/;
  const paths = (await readdir(dist, { recursive: true }))
    .filter(path => incidentPaths.test(path.replace(/^ru\//, '')))
    .sort();
  const hash = createHash('sha256');
  for (const path of paths) hash.update(path + '\0' + await text(join(dist, path)) + '\0');
  return { paths, sha256: hash.digest('hex') };
}

test('project news replaces only its own intro and preserves existing incident outputs', () =>
  withTemporaryDirectory(async (root) => {
    const site = join(root, 'site');
    await copySite(site);
    for (const locale of Object.keys(locales)) {
      await rm(directory(site, locale), { recursive: true, force: true });
    }
    build(site);
    const baseline = await incidentSnapshot(site);
    const originalFeeds = {};
    for (const [locale, { index, feedIndex, other, intro, introText, empty }] of Object.entries(locales)) {
      const html = await checkPage(site, locale, index, other, true);
      assert.ok(html.includes(empty));
      const { xml, items } = await readFeed(site, locale);
      assert.equal(items.length, 1);
      assert.equal(items[0].title, intro);
      assert.equal(items[0].description, introText);
      assert.equal(items[0]['content:encoded'].trim(), `<p>${introText}</p>`);
      checkIdentity(items[0], origin + index, feedIndex, '2026-12-12T00:00:00.000Z');
      assert.equal(existsSync(join(site, 'dist' + index, 'product-rss', 'index.html')), false);
      originalFeeds[locale] = xml;
    }

    const drafts = { ru: await firstArticle('ru'), en: await firstArticle('en') };
    await writeArticle(site, 'ru', 'product-rss', drafts.ru);
    build(site);
    const firstRu = await readFeed(site, 'ru');
    assert.equal(firstRu.items.length, 1);
    checkIdentity(firstRu.items[0], origin + '/ru/updates/product-rss/', '/updates/product-rss/', publishedAt);
    assert.equal((await readFeed(site, 'en')).xml, originalFeeds.en);
    assert.equal(existsSync(join(site, 'dist/en/updates/product-rss/index.html')), false);
    await checkPage(site, 'ru', '/ru/updates/product-rss/', '/en/updates/', false);
    const ruIndex = await checkPage(site, 'ru', '/ru/updates/', '/en/updates/', true);
    assert.ok(ruIndex.includes('href="/ru/updates/product-rss/"'));
    assert.ok(!ruIndex.includes(locales.ru.empty));

    await writeArticle(site, 'en', 'product-rss', drafts.en);
    const collisionId = baseline.paths.find(path => /^incidents\/[^/]+\/index\.html$/.test(path)).split('/')[1];
    const old = '2025-01-01T00:00:00.000Z';
    const codeUrl = 'https://example.invalid/a-very-long-url-that-can-still-wrap';
    await writeArticle(site, 'ru', collisionId, article({
      title: 'Title < & > " in metadata',
      summary: 'Summary & <script> in metadata',
    }, [
      '[Local & relative](../../subscribe/?a=1&b=2) · [Fragment](#update-content) · `<unsafe>`',
      'Use `-onlynet` or `-onlynet=onion`. See `' + codeUrl + '`.',
      '```\n-onlynet\n```',
    ].join('\n\n')));
    await writeArticle(site, 'ru', 'newest', article({
      title: 'Newest', summary: 'Newest summary', pubDate: '2026-12-12T23:59:00.000Z',
    }, 'Newer than the first draft.'));
    await writeArticle(site, 'ru', 'older', article({
      title: 'Oldest', summary: 'Oldest summary', pubDate: old,
    }, 'Older than the first draft.'));
    await writeArticle(site, 'en', 'withheld', article({
      title: 'Draft', summary: 'Unpublished copy', draft: true,
    }, 'This draft is withheld.'));
    await writeArticle(site, 'en', 'scheduled', article({
      title: 'Future', summary: 'Unpublished copy', pubDate: '2027-01-01T00:00:00.000Z',
    }, 'This future edition is withheld.'));
    build(site);
    assert.deepEqual(await incidentSnapshot(site), baseline);

    const publishedFeeds = {};
    for (const [locale, { index, feedIndex, other, intro, prefix }] of Object.entries(locales)) {
      const indexHtml = await checkPage(site, locale, index, other, true);
      assert.ok(indexHtml.includes(`href="${index}product-rss/"`));
      const html = await checkPage(site, locale, index + 'product-rss/', other + 'product-rss/', true);
      assert.ok(html.includes(`datetime="${publishedAt}"`));
      assert.match(html, locale === 'ru' ? />12 декабря 2026</ : />12 December 2026</);
      const subscribePath = (locale === 'ru' ? '/ru' : prefix) + '/subscribe/';
      assert.ok(html.includes(`href="${origin + subscribePath}"`));
      const { xml, items } = await readFeed(site, locale);
      const first = items.find(item => item.link === origin + index + 'product-rss/');
      checkIdentity(first, origin + index + 'product-rss/', feedIndex + 'product-rss/', publishedAt);
      const body = drafts[locale].split(/^---$/m)[2].trim();
      for (const [, href] of body.matchAll(/\]\((https:\/\/[^\s)]+)\)/g)) {
        const articleHref = href === origin + '/subscribe/' ? origin + '/ru/subscribe/' : href;
        assert.ok(html.includes(`href="${articleHref}"`), articleHref);
        assert.ok(first['content:encoded'].includes(`href="${href}"`), href);
      }
      assert.equal(first['content:encoded'].match(/<p>/g)?.length, body.split(/\n\s*\n/).length);
      assert.ok(first['content:encoded'].includes(`href="${origin + prefix}/subscribe/"`));
      assert.ok(!items.some(item => item.title === intro));
      publishedFeeds[locale] = xml;
      if (locale === 'en') assert.deepEqual(items.map(item => item.link), [origin + index + 'product-rss/']);
    }
    for (const slug of ['withheld', 'scheduled', collisionId, 'older', 'newest']) {
      assert.equal(existsSync(join(site, 'dist/en/updates', slug, 'index.html')), false);
    }
    const { items } = await readFeed(site, 'ru');
    assert.deepEqual(items.map(item => item.link), ['newest', ...[collisionId, 'product-rss'].sort(), 'older']
      .map(slug => origin + '/ru/updates/' + slug + '/'));
    const escaped = items.find(item => item.link.endsWith('/' + collisionId + '/'));
    assert.equal(escaped.title, 'Title < & > " in metadata');
    assert.equal(escaped.description, 'Summary &amp; &lt;script&gt; in metadata');
    assert.equal(parser.parse(`<summary>${escaped.description}</summary>`).summary, 'Summary & <script> in metadata');
    assert.match(escaped['content:encoded'], /href="https:\/\/tower21\.org\/subscribe\/\?a=1&amp;b=2"/);
    assert.ok(escaped['content:encoded'].includes(`href="${origin}/updates/${collisionId}/#update-content"`));
    assert.match(escaped['content:encoded'], /<code>&lt;unsafe&gt;<\/code>/);
    const unpaired = await checkPage(site, 'ru', `/ru/updates/${collisionId}/`, '/en/updates/', false);
    assert.ok(unpaired.includes(`href="${origin}/ru/subscribe/?a=1&amp;b=2"`));
    assert.ok(unpaired.includes(`href="${origin}/ru/updates/${collisionId}/#update-content"`));
    assert.ok(unpaired.includes('<code class="update-flag">-onlynet</code>'));
    assert.ok(unpaired.includes('<code class="update-flag">-onlynet=onion</code>'));
    assert.ok(unpaired.includes(`<code>${codeUrl}</code>`));
    assert.ok(unpaired.includes('<pre><code>-onlynet\n</code></pre>'));
    assert.ok(escaped['content:encoded'].includes('<code>-onlynet</code>'));
    assert.ok(!escaped['content:encoded'].includes('update-flag'));
    assert.ok(unpaired.includes('Summary &amp; &lt;script&gt; in metadata'));
    assert.doesNotMatch(unpaired.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '', /<script[ >]/);

    build(site, now + 86400_000);
    for (const locale of Object.keys(locales)) {
      assert.equal((await readFeed(site, locale)).xml, publishedFeeds[locale]);
    }

    for (const locale of Object.keys(locales)) {
      const source = directory(site, locale);
      for (const file of await readdir(source)) await rm(join(source, file));
    }
    build(site);
    for (const locale of Object.keys(locales)) {
      assert.equal((await readFeed(site, locale)).xml, originalFeeds[locale]);
    }
    for (const locale of Object.keys(locales)) {
      await rm(directory(site, locale), { recursive: true });
    }
    build(site);
    for (const [locale, { index, empty }] of Object.entries(locales)) {
      assert.ok((await output(site, index)).includes(empty));
      assert.equal((await readFeed(site, locale)).xml, originalFeeds[locale]);
      assert.equal(existsSync(join(site, 'dist' + index, 'product-rss', 'index.html')), false);
    }
    assert.deepEqual(await incidentSnapshot(site), baseline);
  }));

test('project news fails the build for invalid metadata, routes and body markup', async (t) => {
  const valid = { title: 'Title', summary: 'Summary' };
  const cases = [
    ['blank title', 'valid', article({ ...valid, title: '  ' }, 'Body'), /title/],
    ['unknown metadata', 'valid', article({ ...valid, extra: 'reason: private' }, 'Body'), /reason/],
    ['invalid XML characters', 'valid', article({ ...valid, summary: String.fromCharCode(1) }, 'Body'), /text must be valid in XML/],
    ['UTC time', 'valid', article({ ...valid, pubDate: '2026-02-30T00:00:00.000Z' }, 'Body'), /timestamp must be a valid date/],
    ['duplicate basename', 'nested/valid', article(valid, 'Body'), /slug|filename/i],
    ['unsafe filename', 'Invalid Slug', article(valid, 'Body'), /slug|filename/i],
    ['raw HTML', 'valid', article(valid, '<script>alert(1)</script>'), /raw HTML/i],
    ['unsafe URL', 'valid', article(valid, '[Link](jav&#x61;script:alert%281%29)'), /http|scheme/i],
  ];
  for (const [label, slug, value, expected] of cases) {
    await t.test(label, () => withTemporaryDirectory(async (root) => {
      const site = join(root, 'site');
      await copySite(site, { emptyEnglishIncidents: true, russianIncidentIds: new Set() });
      if (label === 'duplicate basename') await writeArticle(site, 'en', 'valid', article(valid, 'Body'));
      await writeArticle(site, 'en', slug, value);
      const result = buildSite(site, { now });
      assert.notEqual(result.status, 0, 'The invalid project update must fail the build');
      assert.match(result.stdout + result.stderr, expected);
    }));
  }
});
