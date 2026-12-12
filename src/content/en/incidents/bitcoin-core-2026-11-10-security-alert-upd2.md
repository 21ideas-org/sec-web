---
"title": "Bitcoin Core bug can halt block template creation after a reorg (CVE-2025-62861)"
"description": "Bitcoin Core classifies this as a high-severity bug affecting versions 28.0–28.2 and 29.0–29.1. During a chain reorganization, the node can drop a version 3 (TRUC) transaction from the mempool while retaining transactions that spend its outputs. Block templates then fail validation, so miners cannot produce blocks through that node until it restarts. Bitcoin Core 30.0 shipped the fix on October 10, 2025. The team also released it in 29.2 and 28.3. The last affected branch, 29.x, reached end of life on October 27, 2026."
"pubDate": "2026-11-10T20:10:20.821Z"
"statusTags": ["patch_available"]
"audience": ["node_operators"]
"product": "bitcoin core"
"vendor": "Bitcoin Core"
"action": "If you run an affected version, upgrade to a supported release with the fix, especially if miners rely on your node for block templates. If template creation has already stopped after a reorg, restarting the node rebuilds a consistent mempool. You still need to upgrade. Nodes that already have the fix need no action for this issue."
"hijacked": false
"incidentKey": "bitcoin core|CVE-2025-62861"
"links": [{"label":"bitcoincore.org","url":"https://bitcoincore.org/en/2026/11/10/disclose-cve-2025-62861/"}]
"enPublishedAt": "2026-12-12T12:44:32.879Z"
---
