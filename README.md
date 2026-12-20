# [Tower 21](https://tower21.org/en/)

[![Русский](docs/badges/russian.svg)](README.ru.md)
[![Support](docs/badges/support.svg)](https://tower21.org/en/support/)

Tower 21 is a nonprofit [21ideas](https://21ideas.org/) project that helps Bitcoin users and developers spot wallet bugs, node vulnerabilities, data leaks and compromised software. [Read the latest alerts](https://tower21.org/en/feed/).

<a name="как-это-работает"></a>

A bot monitors [public sources](https://tower21.org/en/sources/) and removes duplicates. A language model selects reports that need attention and drafts alerts for automatic publication. It can miss or misclassify a threat. Delivery can be late or fail. [How the project works](https://tower21.org/en/about/)

<a name="где-читать"></a>

<a name="product-feeds"></a>

## Subscribe

- **[General RSS feed](https://tower21.org/en/rss.xml).** Add this feed to your reader to follow new alerts and updates. It includes alerts without a product or topic ID.
- **Products and topics.** Open [Subscribe](https://tower21.org/en/subscribe/), copy the RSS address for the feed you want and paste it into your reader. You can subscribe before the first alert.
- **Telegram and Nostr.** Follow [Telegram](https://t.me/bitcoin_watch) for short alerts with links to the full reports, or [Tower 21 on Nostr](https://njump.me/npub1wjjg5mhurz8gpl9vsadll4p2wgyvvdstq24uz7apnnfuz4tj9gjsf230v6) for English alerts.
- **Project news.** Changes to the site and subscriptions appear on the [updates page](https://tower21.org/en/updates/) and in a [separate RSS feed](https://tower21.org/en/updates/rss.xml).

A topic can cover several products. For example, alerts about [Bitaxe](https://tower21.org/en/subscribe/#bitaxe) also appear in [Mining and Pools](https://tower21.org/en/subscribe/#mining). Following both can give you duplicates. A missing or incorrect tag can keep an alert out of a product feed. The main feed works independently of those tags.

## Use alerts in an app

The [JSON feed](https://tower21.org/en/incidents.json) lets your app display alert descriptions and recommended actions when available. It lists the same alerts and updates in the same order as the main RSS feed. Each publication has its own `productIds` array, which can contain several IDs or be empty. See the [field reference](docs/incident-json.en.md).

The main feeds include the full publication history except for [imported reports](docs/en-historical-import.md). Those remain available in the site archive and relevant product feeds. New updates to them appear in the main feeds as usual.

<a name="пример-на-реальной-публикации"></a>

<a name="ledger-example"></a>

<details>
<summary>List Ledger alerts with curl and jq</summary>

```sh
feed=$(curl -fsSL --max-time 30 https://tower21.org/en/incidents.json) &&
  printf '%s\n' "$feed" | jq -Rsr '
    fromjson
    | if .version == 2 and (.items | type) == "array" then .items[]
      else error("Expected an incidents JSON v2 feed") end
    | if (.productIds | type) != "array" then error("Invalid productIds") else . end
    | select(.productIds | index("ledger") != null)
    | if .unsafeInstruction or .hijacked
      then .title = ([.description, .action, .title] | join(" "))
      else . end
    | [.title, .url] | @tsv
  '
```

Replace `ledger` with another [subscription ID](src/data/product-subscriptions.json). Check the exit status. Zero with no rows means no matches. The example checks the download, the feed version and the `items` and `productIds` arrays.

The [December 12, 2026 update about Ledger and Liana](https://tower21.org/en/incidents/liana-2026-12-12-security-alert-upd/) has `"productIds":["ledger"]` in JSON and the category `product-id:ledger` in the main RSS feed and the [Ledger feed](https://tower21.org/en/rss/ledger.xml). To remove duplicates, match the JSON `url` with the RSS `link`. RSS GUIDs keep the legacy `sec.21ideas.org` namespace so existing readers recognize entries.

</details>

<a name="разработка-сайта"></a>

## Contribute

[Report an error or suggest an improvement](https://github.com/21ideas-org/sec-web/issues). Include the affected URL if applicable. To suggest a source to monitor, use [GitHub Discussions](https://github.com/21ideas-org/sec-web/discussions/new?category=ideas).

To run the Astro site locally, use Node.js 22.19 or later. Published reports are included here, so you can work on the site without access to the private bot repository.

```sh
npm ci --ignore-scripts
npm run dev
```

Before submitting code, run `npm test`, `npm run check` and `npm run build`.

<a name="фильтрация-rss-по-продукту"></a>
<a name="как-добавить-подписку"></a>

<a name="add-feed"></a>

<details>
<summary>How product feeds work and how to add one</summary>

- Add a stable ID, name and unambiguous aliases to the [registry](src/data/product-subscriptions.json). Describe the [feed’s coverage](src/data/subscription-coverage.ts) and check the [topic label](src/product-subscriptions.ts). A proposal needs only one language. The maintainer can supply the translation so both required descriptions are in place before the final checks. The build creates `/en/rss/<id>.xml` with the full matching history or an introductory item until the first alert.
- [Editorial assignments](src/data/incident-product-ids.json) set all IDs for a publication, including an explicit `[]`. Without an editorial assignment, the [matcher](src/product-subscriptions.ts) assigns only `dependencies` to canonical `ghsa-malware` slugs, including updates. A package name can impersonate a wallet. For other publications it reads `product` from the published original, or from the alert itself if unpaired. Exact IDs, names, aliases and explicit rules take priority, ignoring case and extra whitespace.
- For a new component, the matcher looks for whole product names or short aliases such as `BTCPay` and `ESP-Miner`. Both `coinos-server` and `coinos mint` match `coinos`. Topic names require an exact match. A brand inside a registered package or indexer name does not select the brand’s feed. For example, `electrum-client` with a version still belongs to `dependencies`. Bare `bolt11` gets no ID pending review.
- Run `npm test` to check both catalogues, every RSS address and the single introductory item in each empty product feed. Compare matching alerts in RSS and JSON. After status and audience, RSS adds `product:<name>`, `vendor:<source>` and one `product-id:<id>` per subscription. Empty values are omitted. Audience labels starting with a reserved prefix get an extra `audience:` prefix.
- General and product RSS feeds replace characters forbidden by XML 1.0 with `U+FFFD` (`�`). If a validated source URL contains one, the feed uses its standard URL serialization to preserve the destination. The original Markdown stays unchanged.
- Keep existing IDs, feed URLs, permalinks and GUIDs stable. If a change affects coverage or moves a feed, flag it in the proposal. The maintainer notifies subscribers in advance, checks existing subscriptions in both languages before a move and keeps the old URL working afterwards.

</details>

<a name="поддержать-проект"></a>

Tony, the founder of 21ideas, maintains the project. Donations help cover hosting, development, maintenance and calls to the X API and the language model. To offer technical help or introduce a potential sponsor, [contact Tony](https://t.me/Tony_Lightning).

Site code and technical documentation — [MIT](LICENSE). Original alerts and project updates — [CC BY 4.0](docs/licenses/CC-BY-4.0.txt).
