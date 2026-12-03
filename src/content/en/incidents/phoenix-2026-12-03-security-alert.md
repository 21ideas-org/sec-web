---
"title": "ACINQ: Eclair 0.14.8 upgrade especially important for nodes with trampoline relay enabled"
"description": "ACINQ's official channel gives further detail on the Eclair 0.14.8 security release: a timely upgrade is recommended for nodes that have enabled trampoline relay (disabled by default). The vendor also states that Eclair now requires Bitcoin 32 or newer. The message does not disclose which specific issues were fixed; details are on the release page linked in the post."
"pubDate": "2026-12-03T17:21:17.862Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "eclair"
"vendor": "ACINQ / Phoenix"
"action": "If you run an Eclair node without these fixes, upgrade as the vendor recommends; if trampoline relay is enabled (it is disabled by default), do so without delay. First make sure your Bitcoin is version 32 or newer, as the release requires. Then download the build from the release page, verify the checksums and signature, stop eclair, install the new version and start it again. After startup, check synchronization and that your channels are present. If your node already runs a build with these fixes, no action is needed."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "eclair|fp:e87f93361e3398dc"
"enPublishedAt": "2026-12-03T17:30:16.218Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/ACINQ/eclair/releases/tag/v0.14.8"
---
