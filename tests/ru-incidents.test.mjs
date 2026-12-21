import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { buildSite, copySite, rssItemFor, text, withTemporaryDirectory } from './helpers/site.mjs';

const NOW = Date.parse('2026-11-15T12:00:00.000Z');

async function emptyRussianContent(site) {
  for (const name of ['incidents', 'archive']) {
    const directory = join(site, 'src/content', name);
    await rm(directory, { recursive: true, force: true });
    await mkdir(directory, { recursive: true });
  }
}

async function writeIncident(site, id, pubDate, fields = '') {
  await writeFile(join(site, 'src/content/incidents', `${id}.md`), `---
title: ${id}
description: RU thread counter fixture
pubDate: ${pubDate}
audience: [holders]
statusTags: []
links: []
${fields}
---
`);
}

function buildAtFixedTime(site) {
  const built = buildSite(site, { now: NOW });
  assert.equal(built.status, 0, `${built.stdout}\n${built.stderr}`);
}

test('RU orphan counters follow routable roots before and after a missing parent arrives', async () => {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    await emptyRussianContent(site);
    // Write in neither date nor filename order; allIncidents owns chronology.
    await writeIncident(site, 'counter-draft-child', '2026-11-11T00:00:00.000Z', 'parent: counter-draft-root');
    await writeIncident(site, 'counter-root', '2026-11-01T00:00:00.000Z');
    await writeIncident(site, 'counter-latest-update', '2026-11-14T00:00:00.000Z', 'parent: counter-root');
    await writeIncident(site, 'counter-missing-child', '2026-11-13T00:00:00.000Z', 'parent: counter-missing-root');
    await writeIncident(site, 'counter-old', '2025-11-15T11:59:59.999Z');
    await writeIncident(site, 'counter-external-root', '2026-11-15T10:00:00.000Z', 'external: true\nsourceUrl: https://source.invalid/external');
    await writeIncident(site, 'counter-draft-root', '2026-11-15T11:00:00.000Z', 'draft: true');
    await writeIncident(site, 'counter-other-update', '2026-11-08T00:00:00.000Z', 'parent: counter-root');
    await writeIncident(site, 'counter-missing-sibling', '2026-11-12T00:00:00.000Z', 'parent: counter-missing-root');
    await writeIncident(site, 'counter-external-child', '2026-11-10T00:00:00.000Z', 'parent: counter-external-root');
    await writeIncident(site, 'counter-year-boundary', '2025-11-15T12:00:00.000Z');

    buildAtFixedTime(site);
    const index = await text(join(site, 'dist/ru/index.html'));
    assert.ok(index.includes('href="/ru/incidents/counter-latest-update/"'));
    assert.ok(index.includes('data-since="2026-11-13T00:00:00.000Z"'), 'the newest visible orphan anchors the counter, not the later update or ineligible parents');
    assert.match(index, /за год<b>6<\/b>/, 'normal thread + four independent orphans + exact year boundary');
    assert.match(index, /всего<b>9<\/b>/, 'published post count still includes updates');

    const rss = await text(join(site, 'dist/rss.xml'));
    for (const [id, parent] of [
      ['counter-missing-child', 'counter-missing-root'],
      ['counter-missing-sibling', 'counter-missing-root'],
      ['counter-draft-child', 'counter-draft-root'],
      ['counter-external-child', 'counter-external-root'],
    ]) {
      const page = await text(join(site, 'dist/incidents', id, 'index.html'));
      assert.ok(!page.includes('class="up-of"'), `${id} remains standalone`);
      assert.ok(!page.includes(`href="/ru/incidents/${parent}/"`), `${id} has no broken parent link`);
      rssItemFor(rss, id);
    }
    for (const id of ['counter-draft-root', 'counter-external-root']) {
      assert.equal(existsSync(join(site, 'dist/incidents', id, 'index.html')), false);
      assert.ok(!rss.includes(`/incidents/${id}/`), `${id} is excluded from RSS`);
    }

    await writeIncident(site, 'counter-missing-root', '2026-11-02T00:00:00.000Z');
    buildAtFixedTime(site);
    const resolved = await text(join(site, 'dist/ru/index.html'));
    assert.ok(resolved.includes('data-since="2026-11-11T00:00:00.000Z"'), 'the remaining draft-parent orphan is now the newest incident');
    assert.match(resolved, /за год<b>5<\/b>/, 'the two former orphans now count once at their root date');
    assert.match(resolved, /всего<b>10<\/b>/);
    for (const id of ['counter-missing-child', 'counter-missing-sibling']) {
      const page = await text(join(site, 'dist/incidents', id, 'index.html'));
      assert.ok(page.includes('class="up-of"'));
      assert.ok(page.includes('href="/ru/incidents/counter-missing-root/"'));
      assert.ok(page.includes(`<span class="self">${id}</span>`));
      const other = id === 'counter-missing-child' ? 'counter-missing-sibling' : 'counter-missing-child';
      assert.ok(page.includes(`href="/ru/incidents/${other}/"`));
    }
  });
});

test('empty RU incident data has no counter anchor and zero statistics', async () => {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    await emptyRussianContent(site);
    buildAtFixedTime(site);
    const index = await text(join(site, 'dist/ru/index.html'));
    assert.ok(!index.includes('data-since='));
    assert.match(index, /за год<b>0<\/b>/);
    assert.match(index, /всего<b>0<\/b>/);
    assert.doesNotMatch(await text(join(site, 'dist/rss.xml')), /<item>/);
  });
});

test('RU subscriptions include more than 50 posts in deterministic order with full HTML history', async () => {
  await withTemporaryDirectory(async (directory) => {
    const site = join(directory, 'site');
    await copySite(site);
    await emptyRussianContent(site);
    const put = (id, date, fields) => writeIncident(site, id, date, fields);
    const checkFeed = async (expectedIds) => {
      buildAtFixedTime(site);
      const xml = await text(join(site, 'dist/rss.xml'));
      const guids = [...xml.matchAll(/<guid isPermaLink="true">([^<]+)<\/guid>/g)].map(match => match[1]);
      assert.equal((xml.match(/<item>/g) ?? []).length, expectedIds.length);
      assert.deepEqual(guids, expectedIds.map(id => `https://sec.21ideas.org/incidents/${id}/`));
      const json = JSON.parse(await text(join(site, 'dist/incidents.json')));
      assert.deepEqual(json.items.map(item => item.id), expectedIds);
      for (const id of expectedIds) rssItemFor(xml, id);
    };
    const tieDate = '2026-01-01T00:00:00Z';
    await put('rss-draft', '2030-01-02', 'draft: true');
    await put('rss-external', '2030-01-01', 'external: true\nsourceUrl: https://source.invalid/external');
    await put('rss-tie-a', tieDate);
    await put('rss-orphan', '2026-05-02', 'parent: missing-root');
    await put('rss-update', '2026-05-01', 'parent: rss-tie-a');
    const recent = ['rss-orphan', 'rss-update'];
    await checkFeed([...recent, 'rss-tie-a']);

    const filler = [];
    for (let day = 0; day < 47; day++) {
      const id = `rss-post-${day}`;
      await put(id, new Date(Date.UTC(2026, 1, day + 1)).toISOString());
      filler.unshift(id);
    }
    await checkFeed([...recent, ...filler, 'rss-tie-a']);
    // At equal times uppercase Z precedes lowercase a by ID, regardless of system locale.
    await put('rss-tie-Z', tieDate);
    await checkFeed([...recent, ...filler, 'rss-tie-Z', 'rss-tie-a']);
    const root = await text(join(site, 'dist/incidents/rss-tie-a/index.html'));
    assert.equal(await text(join(site, 'dist/ru/incidents/rss-tie-a/index.html')), root);
    assert.ok(root.includes('rel="canonical" href="https://tower21.org/ru/incidents/rss-tie-a/"'));
    assert.ok(root.includes('href="/ru/incidents/rss-update/"'));
    assert.ok((await text(join(site, 'dist/feed/index.html'))).includes('href="/ru/incidents/rss-tie-a/"'));
    assert.match(await text(join(site, 'dist/ru/index.html')), /всего<b>51<\/b>/);
  });
});
