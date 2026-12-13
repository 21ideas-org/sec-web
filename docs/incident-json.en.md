# Incident JSON feeds

[Русский](incident-json.md)

## What each feed includes

- **General RU RSS and JSON** include the full history of publications with their own pages, including individual updates. Items are sorted by descending `pubDate`, then by ascending `id` when dates match. Drafts and external chronology entries are excluded.
- **General EN RSS and JSON** include all published English alerts and updates in descending order of `enPublishedAt`. Entries in the [historical import](en-historical-import.md) are excluded by exact `id`. New English updates to imported publications are eligible for the general feeds.
- **Product and topic RSS feeds** cover the full history of matching publications and updates in both languages. The English product feeds include historical imports using their original `pubDate`.

The static [RU](https://sec.21ideas.org/incidents.json) and [EN](https://sec.21ideas.org/en/incidents.json) files provide public facts for programmatic clients. In each language, the JSON feed contains the same publications in the same order as the general RSS feed (`/rss.xml` and `/en/rss.xml`, respectively).

## JSON format

The root object contains `version` (the integer `2`) and `items` (an array of publications). An empty feed returns `{"version":2,"items":[]}`.

| Field | Meaning |
| --- | --- |
| `id`, `url`, `title` | The publication’s stable basename within its language, its absolute page URL on the configured site domain, and its public title. When storing publications in multiple languages, use the language and ID together as the key. |
| `pubDate`, `enPublishedAt` | UTC ISO 8601 strings with millisecond precision. `pubDate` is the logical publication time. `enPublishedAt` appears only in the EN feed and records when the English text was released. RSS drops milliseconds and represents times to the second. |
| `statusTags` | Facts confirmed for this publication, drawn from `exploitation_confirmed`, `patch_unavailable`, and `patch_available`. An empty array gives no assurance of safety. |
| `audience` | Known audience groups, drawn from `holders`, `node_operators`, `developers`, and `merchant_infra`. Broad and unknown audience labels add no group. |
| `links` | An array of `{label, url}` objects from the publication. URLs must be absolute HTTP(S) URLs without credentials. Links with literal ASCII control characters (C0 and DEL) are omitted. Percent encoding is preserved. Supported links to the same X post are deduplicated to one canonical link. |
| `productIds` | Required array of unique subscription IDs for this publication. A publication with an empty array remains eligible for the general feed. Updates can have their own set of IDs. |
| `product`, `vendor` | Optional display strings for the product and the vendor or source named in the publication. Known variants are normalized, and unknown values keep their original spelling. |
| `incidentKey`, `parent` | Optional opaque strings. `incidentKey` groups publications about the same incident. For an update, `parent` holds the published ID of the root. The root may be absent from the feed, for example if it has no published page in that language or is part of the English historical import. |
| `unsafeInstruction`, `hijacked` | Optional flags emitted with the value `true`. `unsafeInstruction` marks an unsafe instruction in the publication and suppresses status facts. `hijacked` marks signs that an official account was compromised. Either flag results in an empty `links` array. |

Required arrays are present even when empty. The feed omits optional fields with no value and contains no `null` values. Facts apply to the individual publication. Later updates appear as separate items.

## Product and topic subscriptions

The [subscription registry](../src/data/product-subscriptions.json) lists every valid
`productIds` value. Each ID has a product or topic RSS feed. A publication appears once
in the general feed even if it has multiple IDs. RSS includes one matching category
per ID. A publication with an empty array remains eligible for the general feeds.

The README covers [how to subscribe](../README.md#product-feeds),
[the Ledger and Liana example](../README.md#ledger-example) and
[how to add a feed](../README.md#add-feed).
When combining RSS and JSON, match `guid` with `url` within the same language.

### RU example

```json
{"version":2,"items":[{"id":"core-update","url":"https://sec.21ideas.org/incidents/core-update/","title":"Выпущено обновление Bitcoin Core","pubDate":"2026-09-05T23:59:58.123Z","statusTags":["patch_available"],"audience":["node_operators"],"links":[],"product":"Bitcoin Core","productIds":["bitcoin-core"],"parent":"core-advisory"}]}
```

### EN example

```json
{"version":2,"items":[{"id":"core-update","url":"https://sec.21ideas.org/en/incidents/core-update/","title":"Bitcoin Core update released","pubDate":"2026-09-05T23:59:58.123Z","enPublishedAt":"2026-09-06T07:10:00.789Z","statusTags":["patch_available"],"audience":["node_operators"],"links":[],"product":"Bitcoin Core","productIds":["bitcoin-core"],"incidentKey":"example|core","parent":"core-advisory"}]}
```

### Find publications by product and look up the root

```js
const { items } = await (await fetch('/incidents.json')).json();
const coreAlerts = items.filter(item => item.productIds.includes('bitcoin-core'));
const byId = new Map(items.map(item => [item.id, item]));
for (const alert of coreAlerts) {
  const root = alert.parent && byId.get(alert.parent);
  console.log(alert.title, root?.url ?? alert.url);
}
```

If the root is absent from the fetched items, the example prints the link to the update itself. Store `parent` to connect the update to previously fetched publications in the same language.

## Republishing alerts

Original Bitcoin Security Watcher alerts in JSON and RSS are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent the project holds the rights. For each alert, credit Bitcoin Security Watcher, link to its page using `url` (RSS `link`), link to the license and indicate any changes, including translations. For example, use the alert title as the link text and place the credit and license next to it.

The `links` array points to external sources. Their own terms apply. The license does not restrict the use of facts.
