import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
// Use the same parser as Astro's content loader, from its locked dependency tree.
import { parseFrontmatter } from '@astrojs/internal-helpers/frontmatter';
import { z } from 'astro/zod';
import { XMLParser } from 'fast-xml-parser';

/** Shared isolated-harness plumbing: no network and no neighboring checkout. */
export const TESTS = dirname(dirname(fileURLToPath(import.meta.url)));
export const REPOSITORY = dirname(TESTS);
export const FIXTURES = join(TESTS, 'fixtures');

export async function withTemporaryDirectory(run) {
  const directory = await mkdtemp(join(tmpdir(), 'sec-web-test-'));
  try {
    return await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

export async function copySite(target, { emptyEnglishIncidents = false, russianIncidentIds } = {}) {
  const excluded = new Set(['.astro', '.astro-cache', '.git', 'dist', 'node_modules']);
  await cp(REPOSITORY, target, {
    recursive: true,
    filter(source) {
      const path = relative(REPOSITORY, source);
      if (russianIncidentIds && path.startsWith('src/content/incidents/') && path.endsWith('.md')) {
        return russianIncidentIds.has(path.split('/').at(-1).slice(0, -3));
      }
      const first = path.split('/')[0];
      return !excluded.has(first);
    },
  });
  if (emptyEnglishIncidents) {
    const incidents = join(target, 'src/content/en/incidents');
    await rm(incidents, { recursive: true, force: true });
    await mkdir(incidents, { recursive: true });
  }
  if (russianIncidentIds && emptyEnglishIncidents) {
    // A reduced fixture corpus owns its editorial relationships.
    await writeFile(join(target, 'src/data/incident-thread-overrides.json'), '{}');
  }
  await symlink(join(REPOSITORY, 'node_modules'), join(target, 'node_modules'), 'dir');
}

export async function text(path) {
  return readFile(path, 'utf8');
}

export function buildSite(site, { now } = {}) {
  // Freeze Date.now in the build process when testing counters and time windows.
  const clock = now === undefined ? [] : ['--import', `data:text/javascript,Date.now=()=>${now}`];
  return spawnSync(process.execPath, [...clock, join(REPOSITORY, 'node_modules/astro/bin/astro.mjs'), 'build'], {
    cwd: site,
    encoding: 'utf8',
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    timeout: 120_000,
  });
}

export function frontmatter(source) {
  const data = parseFrontmatter(source).frontmatter;
  // Match the site's date coercion; missing/invalid dates must not silently skip counts.
  return { ...data, pubDate: z.coerce.date().parse(data.pubDate) };
}

export async function corpus(directory) {
  const files = await readdir(directory, { recursive: true });
  return Promise.all(files.filter((file) => file.endsWith('.md')).map(async (file) => ({
    id: file.split('/').at(-1).slice(0, -3),
    data: frontmatter(await text(join(directory, file))),
  })));
}

export function rssItemFor(xml, id, locale = 'ru') {
  const canonical = `https://tower21.org/${locale === 'en' ? 'en/' : 'ru/'}incidents/${id}/`;
  const item = xml
    .split('<item>')
    .slice(1)
    .map((part) => `<item>${part.slice(0, part.indexOf('</item>') + '</item>'.length)}`)
    .find((part) => part.includes(`<link>${canonical}</link>`));
  assert.ok(item, `${id} is missing from RSS`);
  return { canonical, item };
}

export function rssContent(item) {
  const encoded = item.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/)?.[1];
  assert.ok(encoded, 'RSS item has no content:encoded');
  return encoded
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/**
 * One feed row, isolated by an identifying markup fragment, usually the permalink.
 *
 * The split keeps a single row in scope: a chunk ends where the next row begins.
 * Producer fixtures share their title, so the title alone cannot identify a row.
 */
export function rowFor(html, needle) {
  const row = html.split('<div class="row"').find((part) => part.includes(needle));
  assert.ok(row, `row for ${needle} is missing`);
  return row;
}

/**
 * Canonical audience IDs a row exposes to the client filter.
 *
 * An empty list renders as a bare attribute, so both forms are accepted, but the
 * attribute itself must be present: a row without it would silently drop out of
 * every filtered result.
 */
export function rowAudiences(row) {
  const match = row.match(/^ data-audience(?:="([^"]*)")?[ >]/);
  assert.ok(match, 'row is missing data-audience');
  return (match[1] ?? '').split(' ').filter(Boolean);
}

/** Read the actual serialized feed, preserving single-item and empty collections. */
export async function subscriptionItems(site, locale) {
  const prefix = locale === 'en' ? 'en/' : '';
  const xml = await text(join(site, 'dist', prefix + 'rss.xml'));
  const parser = new XMLParser({
    trimValues: false,
    parseTagValue: false,
    isArray: (tag) => tag === 'item' || tag === 'category',
  });
  return parser.parse(xml).rss.channel.item ?? [];
}
