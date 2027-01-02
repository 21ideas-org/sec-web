import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { buildSite, copySite, frontmatter, rssItemFor, subscriptionItems, text, withTemporaryDirectory } from './helpers/site.mjs';

const REVIEW = 'stacker-news-security-2027-01-01-security-alert';

function build(site) {
  const result = buildSite(site);
  assert.equal(result.status, 0, result.stdout + result.stderr);
}

async function reviewItems(site, prefix) {
  const { items } = JSON.parse(await text(join(site, 'dist', prefix, 'incidents.json')));
  return items.filter(item => item.id === REVIEW);
}

test('the MCP review keeps the same subscription when a later English edition is published', async () => {
  await withTemporaryDirectory(async site => {
    await copySite(site, { russianIncidentIds: new Set([REVIEW]), emptyEnglishIncidents: true });
    build(site);

    const [russian] = await reviewItems(site, '');
    assert.deepEqual(russian?.productIds, ['dependencies']);
    assert.deepEqual(await reviewItems(site, 'en'), []);
    assert.deepEqual(await subscriptionItems(site, 'en'), []);
    const englishProductRss = join(site, 'dist/en/rss/dependencies.xml');
    assert.ok(!(await text(englishProductRss)).includes(REVIEW));

    const original = frontmatter(await text(join(site, 'src/content/incidents', REVIEW + '.md')));
    const translation = {
      title: 'MCP report fixture',
      description: 'A synthetic English edition.',
      product: 'Electrum',
      pubDate: original.pubDate.toISOString(),
      enPublishedAt: '2027-01-04T00:00:00.000Z',
      audience: [],
      statusTags: [],
      links: [],
      hijacked: false,
      incidentKey: original.incidentKey,
    };
    await writeFile(join(site, 'src/content/en/incidents', REVIEW + '.md'), `---\n${JSON.stringify(translation)}\n---\n`);
    build(site);

    const english = await reviewItems(site, 'en');
    assert.equal(english.length, 1);
    const [review] = english;
    assert.deepEqual(review.productIds, ['dependencies']);
    assert.equal(review.title, translation.title);
    assert.equal(review.product, translation.product);
    assert.equal(review.pubDate, russian.pubDate);
    assert.equal(review.enPublishedAt, translation.enPublishedAt);

    const rss = await subscriptionItems(site, 'en');
    assert.deepEqual(rss.filter(item => item.link === review.url).map(item => item.pubDate),
      [new Date(translation.enPublishedAt).toUTCString()]);
    const { item } = rssItemFor(await text(englishProductRss), REVIEW, 'en');
    assert.match(item, /<category>product-id:dependencies<\/category>/);
  });
});
