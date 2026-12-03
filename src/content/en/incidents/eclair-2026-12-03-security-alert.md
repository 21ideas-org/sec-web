---
"title": "ACINQ releases Eclair 0.14.8 with security fixes: some issues can be exploited by malicious nodes"
"description": "ACINQ says this is a patch release with security hardening fixes, and some of the issues can be exploited by malicious nodes. The vendor highly recommends upgrading and thanks researchers for their responsible disclosures. ACINQ also states that this release requires Bitcoin Core 32.x (newer versions may be used but have not been extensively tested). Details of the fixes are in the release notes; the release page is linked in this post."
"pubDate": "2026-12-03T16:50:10.348Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "eclair"
"vendor": "ACINQ / Eclair"
"action": "If you run an Eclair node without these fixes, upgrade as the vendor recommends. First make sure your Bitcoin Core is 32.x, as the new release requires. Then download the build from the release page, import ACINQ's release signing key, and verify the checksums and signature using the vendor's instructions. Stop eclair, install the new version, and restart it. You do not need to close channels, and the release is compatible with previous Eclair versions. After startup, check that the node is synced and your channels are present. If your node already runs a build with these fixes, no action is needed."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "eclair|ctx-v1:41f57c1267fa18179edf97d2e6e7fb53693175c94d9b90aecb5b1e7178d0b55c"
"enPublishedAt": "2026-12-03T17:00:16.606Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/ACINQ/eclair/releases/tag/v0.14.8"
---
