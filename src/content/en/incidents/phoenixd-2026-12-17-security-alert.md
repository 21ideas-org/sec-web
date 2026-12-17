---
"title": "phoenixd 0.9.5: fixes for offer payments, lnurl and API access after responsible disclosures"
"description": "The phoenixd 0.9.5 release thanks reporters for responsible disclosures and includes a number of fixes affecting payments and access: the chain of an offer is checked before paying it, an explicit amount is required when paying via lnurl, the username and domain of lightning addresses are validated, the size and duration of lnurl requests are bounded, the entire balance is sent only when sendAll is true, API passwords are compared in constant time, full access is required to export payments, and basic auth from browsers is rejected. The release also fixes parsing of configuration values that contain an equals sign and documents that the limited-access password must not be shared."
"pubDate": "2026-12-17T17:10:46.983Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "node_operators"
"product": "phoenixd"
"vendor": "ACINQ / phoenixd"
"action": "If you use phoenixd to receive or send Lightning payments, update to 0.9.5 soon, verifying the release signature and checksums as described in the release instructions. Do not share the limited-access password with anyone; if it may have reached others, change the API passwords after updating. If any configuration values contain an equals sign, check that the configuration is read correctly. Installations already running a build with these fixes need no action."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "phoenixd|fp:e1cde43d35dea1f6"
"enPublishedAt": "2026-12-17T17:20:19.732Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/ACINQ/phoenixd/releases/tag/v0.9.5"
---
