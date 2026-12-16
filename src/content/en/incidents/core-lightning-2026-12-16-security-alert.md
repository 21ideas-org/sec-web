---
"title": "Core Lightning: node can exhaust memory and CPU and stop responding after a restart, fixed in 26.06.12"
"description": "The project reports that the 26.06.12 point release fixes a bug where restarting while a closed channel was still being resolved on chain could leave duplicate watches behind. When later transactions spent the watched outputs, the duplicates multiplied, and lightningd could use a huge amount of memory and CPU, hammer its database and stop answering RPC. Restarting or downgrading to an earlier 26.06.x release does not clear this state; this release does.\n\nAlso, onchaind now detects and recovers from a chain reorganization that happens during replay. A channel no longer stays stuck in CHANNELD_AWAITING_LOCKIN when the peer's channel_ready arrives after a restart and the funding is older than the startup rescan; an already stuck channel recovers on the next start.\n\nThe same fixes are in v26.12.1. Multi-platform Docker images (amd64, arm64, arm/v7) are available for 26.06.12, including a variant with the VLS remote signer, but they are not tagged latest."
"pubDate": "2026-12-16T17:00:33.676Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "core lightning"
"vendor": "Core Lightning (CLN)"
"action": "Core Lightning node operators without these fixes: upgrade to 26.06.12 (the same fixes are in v26.12.1), especially if recently closed channels are still being resolved on chain. If your node is already consuming excessive memory, just upgrade and start it: the first start rebuilds the closed channel's tracking without the stray watches and forgets the channel once its close is 100 blocks deep. Do not edit the database by hand. Restarting or downgrading to an earlier 26.06.x does not help. Nodes that have run master builds or v26.12.x cannot downgrade to 26.06.x. Before installing, verify the signatures and checksums by following the release instructions, passing both the signature file and the manifest to the signature check. No action is needed if you already have these fixes."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "core lightning|fp:f7d03c871ad1f6c3"
"enPublishedAt": "2026-12-16T17:10:16.614Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/ElementsProject/lightning/releases/tag/v26.06.12"
---
