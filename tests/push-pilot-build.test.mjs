import assert from 'node:assert/strict';
import { copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { buildSite, copySite, FIXTURES, text, withTemporaryDirectory } from './helpers/site.mjs';

test('pilot staging build uses its own origins, manifest and article URLs', async () => {
  await withTemporaryDirectory(async directory => {
    await copySite(directory, { russianIncidentIds: new Set(), emptyEnglishIncidents: true });
    await copyFile(join(FIXTURES, 'site-generated-alert-ru-en-v1.md'), join(directory, 'src/content/incidents/pilot.md'));
    await copyFile(join(FIXTURES, 'site-generated-alert-en-v1.md'), join(directory, 'src/content/en/incidents/pilot.md'));
    const site = 'https://pwa-staging.tower21.test';
    const api = 'https://api-staging.tower21.test';
    const result = buildSite(directory, { env: { TOWER21_PUSH_SITE_ORIGIN: site, TOWER21_PUSH_API_ORIGIN: api } });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const built = join(directory, 'dist');
    for (const prefix of ['', 'en/']) {
      const feed = JSON.parse(await text(join(built, prefix, 'incidents.json')));
      assert.equal(feed.items[0].url, site + '/' + prefix + 'incidents/pilot/');
      const rss = await text(join(built, prefix, 'rss.xml'));
      assert.ok(rss.includes('<link>' + site + '/' + prefix + 'incidents/pilot/</link>'));
      assert.ok(rss.includes('<guid isPermaLink="true">' + site + '/' + prefix + 'incidents/pilot/</guid>'));
      const guide = await text(join(built, prefix, 'subscribe/index.html'));
      assert.match(guide, /rel="manifest" href="\/push\.webmanifest"/);
      assert.ok(guide.includes('data-api-origin="' + api + '"'));
      assert.ok(guide.includes('href="' + site + '/' + prefix + 'subscribe/"'));
    }
    const manifest = JSON.parse(await text(join(built, 'push.webmanifest')));
    assert.deepEqual([manifest.id, manifest.scope, manifest.start_url], ['/', '/', '/']);
    assert.equal(manifest.display, 'standalone');
    assert.ok(manifest.icons.some(icon => icon.sizes === '512x512'));
  });
});
