# [Bitcoin Security Watcher](https://sec.21ideas.org/en/)

[Читать по-русски](README.ru.md)

Bitcoin Security Watcher is a nonprofit [21ideas](https://21ideas.org/) project that helps people who use Bitcoin wallets, run nodes, or maintain payment software learn about security threats in time to act. It covers issues such as wallet and firmware bugs, node vulnerabilities, personal data leaks, and compromised software packages.

The bot collects and deduplicates public reports. A language model selects reports that call for action or attention today and prepares alerts for the bot to publish automatically. The model can make mistakes or miss threats, and alerts can arrive late or fail to arrive. See the [monitored sources](https://sec.21ideas.org/en/sources/) and [how alerts are published](https://sec.21ideas.org/en/about/).

## Subscribe to alerts

Read full reports and incident updates on the website. The main RSS feed covers new alerts across all products, including alerts without a product or topic ID. The [English archive](https://sec.21ideas.org/en/feed/) and relevant product and topic feeds also include historical reports imported after their original publication. These reports are excluded from the main English RSS and JSON feeds. Telegram carries brief alerts and links to the reports.

| Language | Incident history | Main RSS | Channels |
| --- | --- | --- | --- |
| English | [Read on the web](https://sec.21ideas.org/en/feed/) | [English RSS](https://sec.21ideas.org/en/rss.xml) | [@bitcoin_watch on Telegram](https://t.me/bitcoin_watch) · [Nostr](https://njump.me/npub1lm3f47nzyf0rjp6fsl4qlnkmzed4uj4h2gnf2vhe3l3mrj85vqks6z3c7l) |
| Русский | [Читать на сайте](https://sec.21ideas.org/feed/) | [Русская RSS](https://sec.21ideas.org/rss.xml) | [@bitcoin21sec в Telegram](https://t.me/bitcoin21sec) |

Site and subscription news have separate feeds. Read or subscribe to project updates in [English](https://sec.21ideas.org/en/updates/) ([RSS](https://sec.21ideas.org/en/updates/rss.xml)) or [Russian](https://sec.21ideas.org/updates/) ([RSS](https://sec.21ideas.org/updates/rss.xml)).

<a name="фильтрация-rss-по-продукту"></a>

## Product and topic feeds

[Этот раздел на русском](README.ru.md#product-feeds)

Choose a product or topic in the catalogue to see what it covers and copy its RSS URL into your reader. If clipboard access is blocked, copy the displayed URL by hand. With JavaScript disabled, copy the RSS link from your browser’s context menu. [English catalogue](https://sec.21ideas.org/en/subscribe/#product-feeds) · [Russian catalogue](https://sec.21ideas.org/subscribe/#product-feeds)

Each subscription ID has a feed at `/rss/<id>.xml` and `/en/rss/<id>.xml`. For example, Bitcoin Core has its own [English RSS](https://sec.21ideas.org/en/rss/bitcoin-core.xml) and [Russian RSS](https://sec.21ideas.org/rss/bitcoin-core.xml). Product and topic feeds include the full matching history, including individual updates. Until the first alert, the feed has one introductory item. Readers may keep a cached copy after that item disappears from the feed.

A topic can cover several products. For example, alerts directly about [Bitaxe](https://sec.21ideas.org/en/subscribe/#bitaxe) appear in both its own feed and [Mining and Pools](https://sec.21ideas.org/en/subscribe/#mining). If you follow both, you may see the same alert twice. If an alert is tagged incorrectly, it may be missing from a product feed. Follow the main feed to get new alerts regardless of their tags.

### RSS and JSON v2

In each language, JSON and the main RSS feed contain the same alerts in the same order. The main Russian feeds include the full history of alerts and updates with their own site pages. Drafts and external chronology entries stay out of the feeds. The main English feeds contain the full history of published English alerts and updates, excluding only the exact slugs in the [historical import](docs/en-historical-import.md). New updates to imported alerts are eligible as usual. English product and topic feeds include imported alerts using their original `pubDate`. Other items use the English release date (`enPublishedAt`). [English JSON](https://sec.21ideas.org/en/incidents.json) · [Russian JSON](https://sec.21ideas.org/incidents.json)

The RSS categories after status and audience are `product:<name>` for the display name, `vendor:<source>` for the named source, and `product-id:<id>` for each matching subscription. Empty values are omitted. Legacy audience labels that start with one of these reserved prefixes get an extra `audience:` prefix. If your reader supports category filters, you can also filter the main RSS by an exact category such as `product-id:ledger`.

JSON v2 exposes the same subscription IDs in `productIds`. An alert can have several IDs or an empty array, and each update gets its own set. Alerts with no IDs can still appear in the main feed. When combining subscriptions, deduplicate by the alert’s permalink within each language. RSS `link` and `guid` match JSON `url` for that edition. English and Russian permalinks are distinct.

Use the JSON feed to show alerts in a dashboard or monitor them from a script. This example lists English Ledger alerts using `curl` and `jq`.

```sh
feed=$(curl -fsSL --max-time 30 https://sec.21ideas.org/en/incidents.json) &&
  printf '%s\n' "$feed" | jq -Rsr '
    fromjson
    | if .version == 2 and (.items | type) == "array" then .items[]
      else error("Expected an incidents JSON v2 feed") end
    | select(.productIds | index("ledger") != null)
    | [.title, .url] | @tsv
  '
```

Each matching alert prints its title and URL, separated by a tab. Check the exit status before using the output. A successful run with no rows means no matches. Download errors, invalid JSON and unsupported feed versions produce a nonzero exit status. Swap in another ID from the [subscription registry](src/data/product-subscriptions.json). See the [JSON v2 reference](docs/incident-json.en.md) for fields and more examples.

The December 12, 2026 update about Ledger and Liana has `"productIds":["ledger"]` in both JSON feeds and `product-id:ledger` in both main RSS feeds and both Ledger feeds. RSS and JSON point to the same permalink within each language. [English report](https://sec.21ideas.org/en/incidents/liana-2026-12-12-security-alert-upd/) · [Russian report](https://sec.21ideas.org/incidents/liana-2026-12-12-security-alert-upd/) · [English Ledger RSS](https://sec.21ideas.org/en/rss/ledger.xml) · [Russian Ledger RSS](https://sec.21ideas.org/rss/ledger.xml)

<details>
<summary>How subscription IDs are assigned</summary>

Both editions use the full set of IDs [assigned by the editor for a slug](src/data/incident-product-ids.json) when present, including an explicit empty set. Otherwise, the site uses the `product` field of the published Russian alert with the same slug. If there is no published Russian counterpart, the English alert uses its own `product` field. Russian drafts and external chronology entries do not count as counterparts. The vendor and parent alert play no part in the match.

The site normalizes case and whitespace, then looks for an exact match against the registered IDs, names, aliases and [explicit mappings](src/product-subscriptions.ts). For example, the entire string `lnd, btcd, tapd, litd` maps to `lnd` and `btcd`. The site does not split arbitrary lists on commas. An unmatched name yields an empty array. To correct a match, record all applicable IDs under that alert’s slug.

For example, `trezor` covers Trezor devices and Suite. The catalogue distinguishes the Lightning specification `BOLT 11` from `bolt11 (npm)`. The ambiguous spelling `bolt11` stays unassigned pending editorial review.

</details>

## Develop the site

This repository contains the published reports and the Astro site that builds the static pages and feeds. The bot that selects and publishes alerts lives in a separate [private repository](https://github.com/21ideas-org/sec-watcher-bot). You can run the site locally with Node.js 22.19 or later using the published reports in this repository.

```sh
npm ci --ignore-scripts
npm run dev
```

Before submitting a change, run `npm test`, `npm run check`, and `npm run build`.

<details>
<summary>Add or change a product or topic subscription</summary>

1. Add a stable ID, name, and unambiguous aliases to the [registry](src/data/product-subscriptions.json). Add the description of what the feed covers in [both languages](src/data/subscription-coverage.ts) and localize topic names in the [subscription code](src/product-subscriptions.ts).
2. Add the full set of IDs under each relevant slug in the [editorial assignments](src/data/incident-product-ids.json) where needed. Check example matches and make sure aliases are unique.
3. Run the repository checks and inspect both built catalogues, both RSS routes, and the RSS categories and JSON IDs for matching alerts. If a new feed is empty, check its introductory item. Keep existing IDs, RSS URLs, and alert permalinks and GUIDs stable.

Before changing a feed’s coverage or migrating its URL, publish a project update in both languages with the current and upcoming coverage or URL, the effective date, and any steps subscribers need to take. For a URL migration, keep the old URL reachable and verify existing subscriptions in both languages before switching. See the [project update guide](docs/project-updates.md).

</details>

## Give feedback or support the project

To report an error in an alert, feed or page, include the affected URL in a [public GitHub issue](https://github.com/21ideas-org/sec-web/issues). To suggest a public source, use [GitHub Discussions](https://github.com/21ideas-org/sec-web/discussions/new?category=ideas).

Tony, the founder of 21ideas, maintains the project. Contributions help cover hosting, development, maintenance, and calls to the X API and the language model. For funding details, see [Support](https://sec.21ideas.org/en/support/). To offer expert, technical, or organizational help, or to introduce a potential supporter, [contact Tony on Telegram](https://t.me/Tony_Lightning).
