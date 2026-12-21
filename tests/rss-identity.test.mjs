import assert from 'node:assert/strict';
import test from 'node:test';
import { getRssString } from '@astrojs/rss';
import { XMLParser } from 'fast-xml-parser';
import { preserveRssGuids } from '../src/rss-identity.ts';

const parser = new XMLParser({ ignoreAttributes: false });
const site = new URL('https://tower21.org/en/');
const options = { title: 'Tower 21', description: 'Alerts', site };

test('the RSS item link and legacy GUID keep the same path, query and fragment', async () => {
  const path = '/en/incidents/example/?one=%2F&two=%26#history';
  const { items } = preserveRssGuids({ ...options, items: [{ link: path }] });
  const feed = parser.parse(await getRssString({ ...options, items }));
  assert.equal(feed.rss.channel.item.link, 'https://tower21.org' + path);
  assert.deepEqual(feed.rss.channel.item.guid, {
    '#text': 'https://sec.21ideas.org' + path, '@_isPermaLink': 'true',
  });
});

test('only a canonical site link can generate a legacy RSS GUID', () => {
  for (const link of ['https://elsewhere.test/post/', '//elsewhere.test/post/', 'https://user@tower21.org/post/']) {
    assert.throws(() => preserveRssGuids({ ...options, items: [{ link }] }), /canonical site/);
  }
  assert.throws(() => preserveRssGuids({ ...options, items: [{
    link: '/en/', customData: '<guid>replacement</guid>',
  }] }), /no custom item metadata/);
});

test('canonical Russian pages keep their unprefixed GUIDs and feed endpoints keep theirs', async () => {
  const suffix = '?one=%2F&two=%26#history';
  const cases = [
    ['/ru/incidents/example/' + suffix, '/incidents/example/' + suffix],
    ['/ru/updates/example/', '/updates/example/'],
    ['/ru/updates/', '/updates/'],
    ['/rss/bitcoin-core.xml', '/rss/bitcoin-core.xml'],
  ];
  const feed = parser.parse(await getRssString(preserveRssGuids({
    ...options, items: cases.map(([link]) => ({ link })),
  })));
  assert.deepEqual(feed.rss.channel.item.map(item => [item.link, item.guid]), cases.map(([link, guid]) => [
    'https://tower21.org' + link,
    { '#text': 'https://sec.21ideas.org' + guid, '@_isPermaLink': 'true' },
  ]));
});
