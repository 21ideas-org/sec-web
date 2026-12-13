# Incident JSON feeds

[Русский](incident-json.md)

The [English JSON feed](https://sec.21ideas.org/en/incidents.json) includes the alert text and recommended actions when available. Filter by product or topic with `productIds`. Your app can show just the title and a link, or include `description` and `action` without fetching the article or parsing RSS.

**Keep warnings visible even in a compact view.** When `unsafeInstruction` or `hijacked` is true, `description` and `action` contain a warning and protective advice in place of the original text. Show both before the title. The article at `url` provides the full context. Missing flags do not establish safety.

## Track new alerts

The [Bisq update](https://sec.21ideas.org/en/incidents/bisq-2026-11-20-security-alert-upd/) has two product IDs. Here are the relevant fields from that post.

```json
{
  "id": "bisq-2026-11-20-security-alert-upd",
  "url": "https://sec.21ideas.org/en/incidents/bisq-2026-11-20-security-alert-upd/",
  "productIds": [
    "bisq",
    "dependencies"
  ]
}
```

The example tracks four IDs from the [catalogue](https://sec.21ideas.org/en/subscribe/) — `bisq`, `dependencies`, `ledger` and `mynode`. A match on any ID is enough. The Bisq post counts once even though it matches twice.

Save the code as `check.mjs` and run `node check.mjs` in a dedicated directory with Node.js 22 or later. The first run prints the match count and saves the matching IDs in `.bsw-en.json`. Subsequent runs from the same directory print only new matches, oldest first. An older post can match for the first time after a tag is added.

```js
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

const url = 'https://sec.21ideas.org/en/incidents.json';
const showDetails = true;
const wanted = new Set(['bisq', 'dependencies', 'ledger', 'mynode']);
const file = '.bsw-en.json';
const previous = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
const headers = previous?.etag ? { 'If-None-Match': previous.etag } : {};
const response = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
if (response.status === 304) process.exit(0);
if (!response.ok) throw new Error(`HTTP ${response.status}`);

const { version, items } = await response.json();
if (version !== 2 || !Array.isArray(items)) throw new Error('Expected JSON v2');

const byId = new Map(items.map(item => [item.id, item]));
const seen = new Set(previous?.ids);
for (const item of items.toReversed()) {
  if (seen.has(item.id) || !item.productIds.some(id => wanted.has(id))) continue;
  const root = byId.get(item.parent);
  if (previous) {
    const warning = item.unsafeInstruction || item.hijacked;
    const details = [item.description, item.action];
    const lines = warning ? [...details, item.title] : [item.title];
    if (showDetails && !warning) lines.push(...details);
    lines.push(item.url, root?.url);
    console.log('%s', lines.filter(Boolean).join('\n'));
  }
  seen.add(item.id);
}
if (!previous) console.log('Initial matches:', seen.size);

const next = { etag: response.headers.get('etag'), ids: [...seen] };
writeFileSync(file + '.tmp', JSON.stringify(next));
renameSync(file + '.tmp', file);
```

Set `showDetails` to `false` to omit descriptions and actions for ordinary alerts. Warnings still appear.

Each update has its own `id` and `url`. The script also prints the original post’s URL when available. Deduplicate by language and `id`. Several updates can share a `parent` or `incidentKey`.

## Polling the feed

- Start with one request every 10 minutes. This matches the site’s current cache lifetime (`Cache-Control: max-age=600`).
- On a server, save the `ETag` and send it unchanged in `If-None-Match`. A `304 Not Modified` response has no body. In a browser, use a regular `fetch` and let the browser manage its cache.
- Run one check at a time. Change `file` to use a separate state file for each language and filter. On failure, retry later with the last successfully saved state.
- For a bot, record each publication’s ID after successful delivery. Save the new `ETag` only after processing the entire feed.

## What each feed includes

- **General RU RSS and JSON** include the full history of publications with their own pages, including individual updates. Items are sorted by descending `pubDate`, then by ascending `id` when dates match. Drafts and external chronology entries are excluded.
- **General EN RSS and JSON** include all published English alerts and updates in descending order of `enPublishedAt`. Entries in the [historical import](en-historical-import.md) are excluded by exact `id`. New English updates to imported publications are eligible for the general feeds.
- **Product and topic RSS feeds** cover the full history of matching publications and updates in both languages. The English product feeds include historical imports using their original `pubDate`.

[Russian JSON](https://sec.21ideas.org/incidents.json) and [English JSON](https://sec.21ideas.org/en/incidents.json) follow the same selection and order as the main RSS feed in each language.

## JSON format

The root object contains `version` (the integer `2`) and `items` (an array of publications). An empty feed returns `{"version":2,"items":[]}`.

| Field | Meaning |
| --- | --- |
| `id`, `url`, `title` | The publication’s stable basename within its language, its absolute page URL on the configured site domain, and its public title. When storing publications in multiple languages, use the language and ID together as the key. |
| `description` | Required string with the public description in the feed language. May be empty for older alerts. |
| `action` | Recommended action as a string. Omitted when blank or missing. Both text fields are always populated for warnings. |
| `pubDate`, `enPublishedAt` | UTC ISO 8601 strings with millisecond precision. `pubDate` is the logical publication time. `enPublishedAt` appears only in the EN feed and records when the English text was released. RSS drops milliseconds and represents times to the second. |
| `statusTags` | Facts confirmed for this publication, drawn from `exploitation_confirmed`, `patch_unavailable`, and `patch_available`. An empty array gives no assurance of safety. |
| `audience` | Known audience groups, drawn from `holders`, `node_operators`, `developers`, and `merchant_infra`. Broad and unknown audience labels add no group. |
| `links` | An array of `{label, url}` objects from the publication. URLs must be absolute HTTP(S) URLs without credentials. Links with literal ASCII control characters (C0 and DEL) are omitted. Percent encoding is preserved. Supported links to the same X post are deduplicated to one canonical link. |
| `productIds` | Required array of unique subscription IDs for this publication. A publication with an empty array remains eligible for the general feed. Updates can have their own set of IDs. |
| `product`, `vendor` | Optional display strings for the product and the vendor or source named in the publication. Known variants are normalized, and unknown values keep their original spelling. |
| `incidentKey`, `parent` | Optional opaque strings. `incidentKey` groups publications about the same incident. For an update, `parent` holds the published ID of the root. The root may be absent from the feed, for example if it has no published page in that language or is part of the English historical import. |
| `unsafeInstruction`, `hijacked` | Optional flags emitted with the value `true`. `unsafeInstruction` marks an unsafe instruction in the publication and suppresses status facts. `hijacked` marks signs that an official account was compromised. Either flag results in an empty `links` array. |

Ignore unknown fields so clients can accept additions to JSON v2. Render strings as plain text, preserve line breaks and disable automatic links. Use `url` for the article and `links` for sources. Some names use `[.]` in place of dots. The feed excludes the raw Markdown body.

Required arrays are present even when empty. The feed omits optional fields with no value and contains no `null` values. Facts apply to the individual publication. Later updates appear as separate items.

When republishing, credit Bitcoin Security Watcher, link to the alert (`url` in JSON, `link` in RSS) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and note any changes, including translations.

## Product and topic subscriptions

The [subscription registry](../src/data/product-subscriptions.json) lists every valid
`productIds` value. Each ID has a product or topic RSS feed. A publication appears once
in the general feed even if it has multiple IDs. RSS includes one matching category
per ID. A publication with an empty array remains eligible for the general feeds.

The README covers [how to subscribe](../README.md#product-feeds),
[the Ledger and Liana example](../README.md#ledger-example) and
[how to add a feed](../README.md#add-feed).
