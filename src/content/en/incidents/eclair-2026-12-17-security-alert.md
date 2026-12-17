---
"title": "ACINQ releases Eclair v0.14.10 with security fixes: some issues can be exploited by malicious nodes"
"description": "ACINQ says this is a patch release containing security hardening fixes, and that some of these issues can be exploited by malicious nodes. The vendor highly recommends upgrading and thanks researchers for their responsible disclosures. The announcement does not say which specific defects were fixed, referring readers to the release notes for details. According to the vendor, the release is fully compatible with previous Eclair versions."
"pubDate": "2026-12-17T14:40:49.044Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "eclair"
"vendor": "ACINQ / Eclair"
"action": "If you run an Eclair node without these fixes, upgrade as the vendor recommends: download the build from the release page, import the ACINQ signing key, and verify the checksums and signature by following the vendor's verification instructions. Then stop eclair, install the new version and restart it. You do not need to close your channels, as the release is compatible with previous versions. After startup, check that the node is synced and your channels are present. If your node already runs a build with these fixes, no action is needed."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "eclair|ctx-v1:53167533395b09ad43a715ca4825ba6fd14a9f235acc495970c6b2b415f755b5"
"enPublishedAt": "2026-12-17T14:50:14.884Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/ACINQ/eclair/releases/tag/v0.14.10"
---
