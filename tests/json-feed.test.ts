import assert from 'node:assert/strict';
import test from 'node:test';

import { jsonFeed, jsonFeedItem, type JsonFeedOptions } from '../src/json-feed.ts';

const en: JsonFeedOptions = {
  locale: 'en',
  title: 'Test',
  description: 'Test feed',
  homePageUrl: 'https://sec.example/en/',
  feedUrl: 'https://sec.example/en/feed.json',
  incidentPath: '/en/incidents/',
  site: 'https://sec.example/',
};

test('item carries permalink, normalized product/vendor and no private fields', () => {
  const item = jsonFeedItem(
    {
      id: 'core-lightning-2026-09-02-security-alert',
      date: new Date('2026-09-02T10:00:00Z'),
      data: {
        title: 'CLN release',
        description: 'Fix shipped.',
        action: 'Update.',
        product: 'core lightning',
        vendor: 'Core Lightning (CLN)',
        audience: ['node_operators'],
        links: [{ label: 'Release', url: 'https://github.com/ElementsProject/lightning/releases' }],
        reason: 'internal model reasoning',
      },
    },
    en,
  );
  assert.equal(item.id, 'https://sec.example/en/incidents/core-lightning-2026-09-02-security-alert/');
  assert.equal(item.url, item.id);
  assert.equal(item.date_published, '2026-09-02T10:00:00.000Z');
  assert.equal(item._sec.product, 'Core Lightning');
  assert.equal(item._sec.vendor, 'Core Lightning');
  assert.deepEqual(item._sec.audience, ['node_operators']);
  assert.deepEqual(item._sec.sources, [{ label: 'Release', url: 'https://github.com/ElementsProject/lightning/releases' }]);
  assert.equal(item.content_text, 'Fix shipped.\n\nActions to take: Update.');
  assert.ok(!JSON.stringify(item).includes('internal model reasoning'));
});

test('unsafe instruction hides sources and leads with the neutral warning', () => {
  const item = jsonFeedItem(
    {
      id: 'x-2026-10-01-alert',
      date: new Date('2026-10-01T00:00:00Z'),
      data: {
        title: 'Alert',
        description: 'Post text.',
        vendor: 'Example',
        unsafeInstruction: true,
        links: [{ label: 'Post', url: 'https://example.com/post' }],
      },
    },
    en,
  );
  assert.deepEqual(item._sec.sources, []);
  assert.equal(item._sec.unsafe_instruction, true);
  assert.ok(item.content_text.startsWith('The message from Example contains a dangerous instruction.'));
});

test('update items point at their thread root; roots point at themselves', () => {
  const update = jsonFeedItem({ id: 'u', date: new Date(0), data: { title: 'u', parent: 'root' } }, en);
  const root = jsonFeedItem({ id: 'root', date: new Date(0), data: { title: 'r' } }, en);
  assert.equal(update._sec.thread, 'root');
  assert.equal(root._sec.thread, 'root');
});

test('feed is JSON Feed 1.1, newest first', () => {
  const feed = jsonFeed(
    [
      { id: 'old', date: new Date('2026-01-01T00:00:00Z'), data: { title: 'old' } },
      { id: 'new', date: new Date('2026-02-01T00:00:00Z'), data: { title: 'new' } },
    ],
    en,
  );
  assert.equal(feed.version, 'https://jsonfeed.org/version/1.1');
  assert.equal(feed.feed_url, 'https://sec.example/en/feed.json');
  assert.deepEqual(feed.items.map((item) => item.title), ['new', 'old']);
});

test('RU tags follow the RU RSS: the legacy broad audience is left out', () => {
  const item = jsonFeedItem(
    { id: 'x', date: new Date(0), data: { title: 'x', audience: ['all', 'node_operators'] } },
    { ...en, locale: 'ru', incidentPath: '/incidents/' },
  );
  assert.ok(!(item.tags ?? []).includes('Все — старая категория'));
  assert.ok((item.tags ?? []).includes('Операторы нод'));
  assert.deepEqual(item._sec.audience, ['node_operators']);
});
