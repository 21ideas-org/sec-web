import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { XMLParser } from 'fast-xml-parser';
import { buildSite, copySite, frontmatter, REPOSITORY, rssContent, rssItemFor, text, withTemporaryDirectory } from './helpers/site.mjs';

const REAL_ID = 'ledger-2026-12-11-security-alert';
const SOURCE = 'https://publisher.invalid/advisory';
const LITERAL = '<em>literal & intact</em> https://unlinked.invalid/path';
const PRIVATE = 'private-reason-fixture';
const KEY = 'internal-thread-fixture';

function paragraphs(html) {
  return [...html.matchAll(/<p>(.*?)<\/p>/gs)].map(([, body]) => body);
}

function prose(html) {
  return html.replace(/<\/?code>|<span class="nb">|<\/span>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/gu, ' ').trim();
}

test('incident pages and general and product RSS retain complete localized paragraphs and source policy', async () => {
  await withTemporaryDirectory(async root => {
    const site = join(root, 'site');
    await copySite(site, { emptyEnglishIncidents: true, russianIncidentIds: new Set() });
    const editions = [
      { locale: 'ru', prefix: '', label: 'Что делать', marker: 'Русский текст', other: 'English text' },
      { locale: 'en', prefix: 'en/', label: 'Actions to take', marker: 'English text', other: 'Русский текст' },
    ];
    for (const edition of editions) {
      const { locale, prefix, marker } = edition;
      const dir = prefix + 'incidents';
      const file = join('src/content', dir, REAL_ID + '.md');
      let original = await text(join(REPOSITORY, file));
      const report = frontmatter(original);
      // The published RU edition is one line. In this isolated copy insert only
      // paragraph breaks at the same audience transitions as the published EN edition.
      const action = locale === 'en' ? report.action.split('\n\n') :
        report.action.split(/ (?=Nano S Plus,|Nano S:|Адрес сверяйте)/u);
      assert.equal(action.length, 4);
      const parent = report.parent;
      assert.ok(parent);
      if (locale === 'ru') {
        const withBreaks = original.replace(JSON.stringify(report.action), JSON.stringify(action.join('\n\n')));
        assert.notEqual(withBreaks, original);
        original = withBreaks;
      }
      await writeFile(join(site, file), original);

      const layout = {
        description: `${marker}: first paragraph.\r\nA soft wrap.\r\n \t\r\n\r\nSecond: ${LITERAL}`,
        action: `\r\n${marker}: run demo.tool --demo-flag.\n\n\nFinal exception.\r\n`,
      };
      const defaultFields = {
        title: marker,
        pubDate: '2026-12-01T00:00:00.000Z',
        audience: ['holders'],
        statusTags: ['patch_available'],
        product: 'ledger',
        vendor: 'Fixture <vendor>',
        links: [{ label: 'Published source', url: SOURCE }],
        hijacked: false,
        incidentKey: KEY,
        ...(locale === 'en' ? { enPublishedAt: '2026-12-02T00:00:00.000Z' } : { reason: PRIVATE }),
      };
      const cases = [
        { id: 'paragraph-layout', fields: layout },
        { id: 'paragraph-empty', fields: { description: ' \r\n \t\r\n ', action: '' } },
        { id: 'paragraph-blank', fields: { description: marker, action: ' \r\n \t\r\n ' } },
        { id: 'paragraph-missing', fields: { description: marker } },
        { id: 'paragraph-unsafe', fields: { ...layout, unsafeInstruction: true } },
        { id: 'paragraph-hijacked', fields: { ...layout, hijacked: true } },
      ];
      for (const { id, fields } of cases) {
        const body = fields.unsafeInstruction && locale === 'ru' ? 'private-legacy-body' : '';
        await writeFile(join(site, 'src/content', dir, id + '.md'),
          `---\n${JSON.stringify({ ...defaultFields, ...fields })}\n---\n${body}`);
      }
      edition.real = { parent, description: [report.description], action };
    }

    const built = buildSite(site);
    assert.equal(built.status, 0, built.stdout + built.stderr);
    const parser = new XMLParser({ isArray: tag => tag === 'item' });
    for (const { locale, prefix, label, marker, other, real } of editions) {
      const dist = join(site, 'dist', prefix);
      const [general, product] = await Promise.all([
        text(join(dist, 'rss.xml')), text(join(dist, 'rss/ledger.xml')),
      ]);
      const cases = [
        { id: REAL_ID, description: real.description, action: real.action },
        { id: 'paragraph-empty', description: [], action: [] },
        { id: 'paragraph-blank', description: [marker], action: [] },
        { id: 'paragraph-missing', description: [marker], action: [] },
        ...['layout', 'unsafe', 'hijacked'].map(variant => ({
          id: 'paragraph-' + variant,
          description: [marker + ': first paragraph. A soft wrap.', 'Second: ' + LITERAL],
          action: [marker + ': run demo.tool --demo-flag.', 'Final exception.'],
          warning: {
            unsafe: locale === 'ru' ? 'есть опасная инструкция.' : 'contains a dangerous instruction.',
            hijacked: locale === 'ru' ? 'угнан.' : 'appears to be compromised.',
          }[variant],
        })),
      ];
      assert.equal(parser.parse(general).rss.channel.item.length, cases.length);
      assert.equal(parser.parse(product).rss.channel.item.length, cases.length);
      for (const { id, description, action, warning } of cases) {
        const message = locale + '/' + id;
        const page = await text(join(dist, 'incidents', id, 'index.html'));
        const { item } = rssItemFor(general, id, locale);
        const content = rssContent(item);
        assert.equal(rssContent(rssItemFor(product, id, locale).item), content, message);
        const pageDescription = page.match(/<\/h1>\s*((?:<p>.*?<\/p>\s*)*)/s)?.[1] ?? '';
        const panel = page.match(/<div class="action panel">\s*<div class="k">([^<]+)<\/div>(.*?)<\/div>/s);
        assert.equal(panel?.[1], action.length ? label : undefined, message);
        assert.deepEqual(paragraphs(pageDescription).map(prose), description, message);
        assert.deepEqual(paragraphs(panel?.[2] ?? '').map(prose), action, message);
        const rssParagraphs = paragraphs(content);
        if (warning) assert.ok(rssParagraphs.shift().includes(warning), message);
        if (!warning) {
          const sources = rssParagraphs.pop();
          assert.ok(sources.includes('<strong>'), message);
        }
        const rssReport = rssParagraphs.slice(0, description.length + action.length);
        assert.deepEqual(rssReport.map(body => prose(body.replace(`<strong>${label}:</strong> `, ''))),
          [...description, ...action], message);
        assert.equal(rssParagraphs.length, rssReport.length, message);
        const heading = `<strong>${label}:</strong>`;
        assert.equal(content.split(heading).length - 1, action.length ? 1 : 0, message);
        if (action.length) assert.ok(rssReport[description.length].startsWith(heading), message);
        // The escaping contract applies to rendered prose. Literal markup
        // inside a quoted metadata attribute cannot become an HTML element.
        assert.doesNotMatch(page.slice(page.indexOf('<article')), /<em>literal/, message);
        assert.doesNotMatch(content, /<em>literal/, message);
        for (const result of [page, content]) {
          assert.ok(!result.includes(other), message);
          assert.doesNotMatch(result, /private-reason-fixture|private-legacy-body|internal-thread-fixture|href="https:\/\/unlinked\.invalid/, message);
          if (warning) assert.ok(result.includes(warning), message);
          if (id !== REAL_ID) assert.equal(result.includes(SOURCE), !warning, message);
          if (id === 'paragraph-layout') {
            assert.match(result, /<code>demo\.tool<\/code> <span class="nb">--demo-flag<\/span>/, message);
          }
        }
        if (id === REAL_ID) {
          assert.ok(!page.includes(`href="/${prefix}incidents/${real.parent}/"`));
          if (locale === 'en') assert.match(page, /Update to incident\./);
        }
      }
    }
  });
});
