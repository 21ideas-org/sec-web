import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { buildSite, copySite, text, withTemporaryDirectory } from './helpers/site.mjs';

const versions = '«v0.0.6-alpha», (v26.06rc2); v0.21.5-beta.rc1, v0.4.3-rc.6, V2.4.0-beta-7,'
  + ' v0.7.17-pre9, v29.4.3.knots20260508, v26.12.x. v29.x «v30.x», (V3.X); v4.x.';
// The last letters of alphа and v29.х are Cyrillic.
const names = [
  'demo.tool', 'v0.0.6-alpha.invalid', 'v26.06rc2.example', 'v2.3-alphа', 'v1.2.zip',
  'v29.x.invalid', 'v29.xyz', 'v29.knots20260508', 'dev29.x', 'v29.х',
];
const plainNames = names.map(name => name.replaceAll('.', '[.]')).join(', ');
const htmlNames = names.map(name => '<code>' + name + '</code>').join(', ');
const source = { label: 'Advisory & <notes>', url: 'https://publisher.invalid/v26.06rc2?x=1&y=2' };
const editions = [
  { prefix: '', marker: 'Выпуск', action: 'Что делать', attribution: 'Источник', status: 'Патч есть' },
  { prefix: 'en/', marker: 'Release', action: 'Actions to take', attribution: 'Source', status: 'Patch available' },
];
const parser = new XMLParser({
  ignoreAttributes: false, trimValues: false, parseTagValue: false,
  isArray: tag => tag === 'item' || tag === 'category',
});

test('incident RSS preserves versions, inert text and valid XML in both locales', async t => {
  await withTemporaryDirectory(async site => {
    await copySite(site, { emptyEnglishIncidents: true, russianIncidentIds: new Set() });
    for (const { prefix, marker } of editions) {
      const fields = {
        title: marker + ' ' + versions,
        description: marker + ' <tag> & ' + versions + ' ' + names.join(', '),
        action: versions + '\n\n' + marker + ' ≤ 2 🔒',
        product: 'Ledger', vendor: 'Publisher', pubDate: '2031-01-01T00:00:00.123Z',
        audience: ['developers'], statusTags: ['patch_available'], hijacked: false,
        links: [source], incidentKey: 'internal-key',
        ...(prefix ? { enPublishedAt: '2031-01-02T00:00:00.456Z' } : { reason: 'PRIVATE_REASON' }),
      };
      const cases = {
        versions: {},
        hidden: { unsafeInstruction: true },
        controls: {
          title: marker + '\ufffe!', description: 'a\u0001b\tc\uffff',
          action: 'x\u000by', vendor: 'A\u001fB',
          links: [{ label: 'C\u0002D', url: 'https://publisher.invalid/report\u0001v2' }],
        },
      };
      for (const [id, extra] of Object.entries(cases)) {
        const data = JSON.stringify({ ...fields, ...extra }).replaceAll('\ufffe', '\\uFFFE').replaceAll('\uffff', '\\uFFFF');
        await writeFile(join(site, 'src/content', prefix + 'incidents', id + '.md'), '---\n' + data + '\n---\n');
      }
    }
    const build = buildSite(site);
    assert.equal(build.status, 0, build.stdout + build.stderr);

    for (const { prefix, marker, action, attribution, status } of editions) {
      const dist = join(site, 'dist', prefix);
      const json = JSON.parse(await text(join(dist, 'incidents.json')));
      const page = await text(join(dist, 'incidents/versions/index.html'));
      const title = marker + ' ' + versions;
      const description = marker + ' <tag> & ' + versions + ' ' + plainNames;
      const html = marker + ' &lt;tag&gt; &amp; ' + versions + ' ' + htmlNames;
      const entry = json.items.find(item => item.id === 'versions');
      const url = 'https://tower21.org/' + (prefix || 'ru/') + 'incidents/versions/';
      const guid = 'https://sec.21ideas.org/' + prefix + 'incidents/versions/';
      for (const path of ['rss.xml', 'rss/ledger.xml']) {
        const xml = await text(join(dist, path));
        const items = parser.parse(xml).rss.channel.item;
        const find = id => items.find(item => item.link.endsWith('/incidents/' + id + '/'));
        const item = find('versions');
        await t.test(prefix + path + ' delivery and sources', () => {
          assert.deepEqual(items.map(item => item.link), json.items.map(item => item.url));
          assert.doesNotMatch(xml + page, /PRIVATE_REASON|internal-key/);
          assert.doesNotMatch(JSON.stringify(json), /PRIVATE_REASON/);
          assert.equal(item.link, url);
          assert.deepEqual(item.guid, { '#text': guid, '@_isPermaLink': 'true' });
          assert.equal(item.pubDate, new Date(entry.enPublishedAt ?? entry.pubDate).toUTCString());
          assert.ok(item.category.includes('product-id:ledger'));
          assert.ok(item.category.includes('vendor:Publisher'));
          assert.ok(item.category.includes(status));
          assert.ok(!find('hidden').category.includes(status));
          assert.deepEqual(entry.links, [source]);
          const content = item['content:encoded'];
          for (const report of [content, page.slice(page.indexOf('<article'))]) {
            assert.ok(report.includes('href="https://publisher.invalid/v26.06rc2?x=1&amp;y=2"'));
            assert.ok(report.includes('Advisory &amp; &lt;notes&gt;'));
            assert.doesNotMatch(report, /<tag>|<notes>/);
          }
          assert.equal(content.match(/<a /g).length, 1);
          assert.doesNotMatch(find('hidden')['content:encoded'], /publisher\.invalid|<a /);
        });
        await t.test(prefix + path + ' exact plain description and release labels', () => {
          assert.equal(item.description, description);
          assert.equal(item.title, title);
          assert.equal(entry.title, title);
          assert.equal(entry.description, description);
          assert.equal(entry.action, versions + '\n\n' + marker + ' ≤ 2 🔒');
        });
        await t.test(prefix + path + ' full incident content', () => {
          assert.equal(item['content:encoded'], [
            '<p>' + html + '</p>',
            '<p><strong>' + action + ':</strong> ' + versions + '</p>',
            '<p>' + marker + ' ≤ 2 🔒</p>',
            '<p><strong>' + attribution + ':</strong> '
              + '<a href="https://publisher.invalid/v26.06rc2?x=1&amp;y=2">Advisory &amp; &lt;notes&gt;</a></p>',
          ].join('\n'));
        });
        await t.test(prefix + path + ' XML 1.0 characters', () => {
          assert.equal(XMLValidator.validate(xml), true);
          assert.doesNotMatch(xml, /[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/u);
          const item = find('controls');
          assert.equal(item.title, marker + '\ufffd!');
          assert.equal(item.description, 'a\ufffdb\tc\ufffd');
          assert.ok(item.category.includes('vendor:A\ufffdB'));
          assert.match(item['content:encoded'], /x\ufffdy/);
          assert.match(item['content:encoded'], /href="https:\/\/publisher\.invalid\/report%01v2">C\ufffdD<\/a>/);
          const entry = json.items.find(item => item.id === 'controls');
          assert.equal(entry.title, marker + '\ufffe!');
          assert.deepEqual(entry.links, []);
        });
      }
      await t.test(prefix + 'incident page versions and inert names', () => {
        assert.ok(page.includes('<h1>' + title + '</h1>'));
        assert.ok(page.includes('<p>' + html + '</p>'));
        assert.ok(page.includes('<p>' + versions + '</p>'));
        assert.ok(page.includes('<p>' + marker + ' ≤ 2 🔒</p>'));
      });
    }
  });
});
